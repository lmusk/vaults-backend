import bcrypt, { hash } from 'bcryptjs';
import httpStatus from 'http-status';
import randomstring from 'randomstring';
import config from '../config/config';
import { tokenTypes } from '../config/tokens';
import apiCalls from '../utils/apicalls';
import catchAsync from '../utils/catchasync';
import { socketClient } from '../utils/socketclient';
import { IPlayer, EFA, Player } from '../models';
import QRCode from "qrcode";
import speakeasy from "speakeasy";
import { NextFunction, Request, Response } from '../types';
import {
  create,
  getByEmail,
  getByMobile,
  updateOne,
  getPermissionById
} from '../services/playermanage.service';
const authenticator = require('authenticator');

import {
  createFinmoCustomer,
  getFinmoCustomer,
  isWalletReady
} from '../services/finmomanage.service';

import {
  generateAuthTokens,
  removeToken,
  verifyToken
} from '../services/playertoken.service';

import {
  blackListOtp,
  checkOtp,
  getOtpByMessageId,
  saveOtp
} from '../services/smsotp.service';
import { sendError, sendSuccess } from '../utils';

import { status } from '../config/status';
import { is_availabel_otp } from '../services/user.service';

export const register = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let playerParams = req.body

    const permissionPlayer = await getPermissionById(playerParams.permissionplayerid);

    const finmoParams: any = {
      type: permissionPlayer.title,
      username: playerParams.username,
      firstname: playerParams.firstname,
      lastname: playerParams.lastname,
      email: playerParams.email,
      phone_number: playerParams.mobilenumber
    }
    const finmo_customer_id = await createFinmoCustomer(finmoParams)

    if (finmo_customer_id == 'error') {
      sendError({
        res,
        message: 'Finmo Account Creatiion Failed',
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      playerParams = { ...playerParams, finmo_id: finmo_customer_id }
      const player = await create(playerParams, res);
      if (player) {
        const token = await generateAuthTokens(player);

        sendSuccess({
          res,
          message: 'user created successfully',
          data: {
            player,
            token: { accessToken: token }
          }
        });
      } else {
        sendError({
          res,
          message: 'server error.',
          code: httpStatus.INTERNAL_SERVER_ERROR
        });
      }
      // if (!player) return;

    }
  }
);

export const login = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    const user = await getByEmail(email);
    if (!user) {
      sendError({
        res,
        message: 'Email not found',
        code: httpStatus.UNAUTHORIZED
      });
      return;
    }

    const isPasswordMatch = await user.isPasswordMatch(password);
    if (!isPasswordMatch) {
      sendError({
        res,
        message: 'Invalid credentials',
        code: httpStatus.UNAUTHORIZED
      });
      return;
    }

    const token = await generateAuthTokens(user);
    const efaData = await EFA.findOne({ userId: user._id });

    if (efaData && efaData.status) {
      const token = await generateAuthTokens(user);
      sendSuccess({ res, message: '2fa enabled', data: { id: user._id, token } });
      return
    }

    if (user.status == status[0]) {
      sendSuccess({
        res,
        message: 'login successful',
        data: {
          user,
          token: token
        }
      });
    } else {
      sendError({
        res,
        message: 'Manager not allowed you',
        code: httpStatus.UNAUTHORIZED
      });
    }

  }
);

export const forgotPassword = catchAsync(
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // const { mobilenumber } = req.body;
    // const otpCode = randomstring.generate({
    //   length: 4,
    //   charset: 'numeric'
    // });
    // const data = {
    //   to: mobilenumber,
    //   type: 'OTP',
    //   sender: process.env.KALEYRA_SENDER_ID,
    //   body: `OTP for your ${otpCode}. This OTP is valid for ${config.jwt.verifyOtpExpirationMinutes} mins only. Do not share it with anyone. JUBILEE HILLS BANK`,
    //   template_id: process.env.KALEYRA_TEMPLATE_ID,
    //   callback:
    //     '{"url":"https://webhook.site/c2514744-ea80-41a5-a1c5-7a8368aeb072","method":"POST","header":{"x-api-key":"qwxxxxxxxxxxxxxxxxdv","x-randoem-id":"23xxxxey"},"retry":{"count":"3","interval":["10","10","10"]}}'
    // };

    // apiCalls.kaleyraSMSAxios
    //   .post('/messages', data, {
    //     headers: {
    //       'Content-Type': 'application/x-www-form-urlencoded'
    //     }
    //   })
    //   .then(async (response): Promise<void> => {
    //     const result = await saveOtp(
    //       Number(otpCode),
    //       mobilenumber,
    //       response.data.data[0].message_id
    //     );
    //     if (result) {
    //       sendSuccess({ res });
    //       return;
    //     } else {
    //       sendError({ res, message: 'Failed' });
    //       return;
    //     }
    //   })
    //   .catch((error) => {
    //     if (error.response) {
    //       sendError({
    //         res,
    //         code: error.response.status,
    //         data: error.response.data
    //       });
    //     }
    //     next(error);
    //   });
  }
);

export const logout = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user as IPlayer;
    if (!user) return;
    await removeToken(user);
    sendSuccess({ res, message: 'logout successful' });
  }
);

export const getUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {

    let user = req.user
    const { finmo_id } = req.user

    // const is_wallet_ready = await isWalletReady(finmo_id)

    const finmo_customer = await getFinmoCustomer(finmo_id)

    sendSuccess({ res, data: { user: user, finmodata: finmo_customer[0] } });
  }
);

export const checkAuth = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const token = req.headers.authorization as string;
    const session = await verifyToken(token, tokenTypes.access);
    if (session) {
      sendSuccess({ res, data: true });
    } else {
      sendSuccess({ res, data: false });
    }
  }
);

export const get2FA = catchAsync(async (req: Request, res: Response): Promise<void> => {

  const otpData = await EFA.findOne({ userId: req.body.id });
  if (otpData) {
    // if (!otpData.status) {
    //   QRCode.toDataURL(otpData.otpUrl, (err, dataURL) => {
    //     if (err) {
    //       sendError({
    //         res,
    //         code: httpStatus.UNAUTHORIZED,
    //         message: 'Error generating QR code'
    //       });
    //       return;
    //     } else {
    //       sendSuccess({ res, message: 'success', data: { secret_key: otpData.secret_key, dataURL } });
    //       return
    //     }
    //   });
    // } else {
    sendSuccess({ res, message: 'already enabled', data: {} });
    return
    // }
  } else {
    const formattedKey = authenticator.generateKey();
    const otpauth_url = authenticator.generateTotpUri(formattedKey, req.body.username, "bo.vaults.vc");
    await EFA.insertMany({ userId: req.body.id, secret_key: formattedKey, otpUrl: otpauth_url });
    QRCode.toDataURL(otpauth_url, (err, dataURL) => {
      if (err) {
        sendError({
          res,
          code: httpStatus.UNAUTHORIZED,
          message: 'Error generating QR code'
        });
        return;
      } else {
        sendSuccess({ res, message: 'success', data: { dataURL } });
        return
      }
    });
  }
})

export const Verify_otp_code = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const otpData = await EFA.findOne({ userId: req.body.id });
  const verified = is_availabel_otp(otpData.secret_key, req.body.otpCode)
  if (verified) {
    const data = (await Player.findOne({ _id: req.body.id }).populate(['currencyid', 'permissionplayerid']));
    const token = await generateAuthTokens(data);
    const finmo_customer = await getFinmoCustomer(data.finmo_id)

    sendSuccess({ res, message: 'success', data: { data, token, finmodata: finmo_customer[0] } });
  } else {
    sendError({ res, message: 'Invalid OTP Code!', code: httpStatus.BAD_REQUEST })
  }
})

export const EnableOtpCode = catchAsync(async (req: Request, res: Response): Promise<void> => {
  const otpData = await EFA.findOne({ userId: req.body.id });
  if (otpData.status) {
    sendError({
      res,
      message: 'OTP already enabled',
      code: httpStatus.BAD_REQUEST
    });
    return
  } else {
    const verified = is_availabel_otp(otpData.secret_key, req.body.otpCode)

    if (verified) {
      await EFA.updateOne({ userId: req.body.id }, { status: true });
      sendSuccess({ res, message: 'success', data: {} });
      return
    } else {
      sendError({ res, message: 'Invalid OTP Code!', code: httpStatus.BAD_REQUEST })
      return
    }
  }
})

export const sendOtp = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { mobilenumber } = req.body;
    // const otpCode = randomstring.generate({
    //   length: 4,
    //   charset: 'numeric'
    // });
    // const user = await getByMobile(mobilenumber);
    // if (user) {
    //   sendError({
    //     res,
    //     message: 'The number is already in use'
    //   });
    //   return;
    // }
    // const data = {
    //   to: mobilenumber,
    //   type: 'OTP',
    //   sender: process.env.KALEYRA_SENDER_ID,
    //   body: `OTP for your ${otpCode}. This OTP is valid for ${config.jwt.verifyOtpExpirationMinutes} mins only. Do not share it with anyone. JUBILEE HILLS BANK`,
    //   template_id: process.env.KALEYRA_TEMPLATE_ID,
    //   callback:
    //     '{"url":"https://webhook.site/c2514744-ea80-41a5-a1c5-7a8368aeb072","method":"POST","header":{"x-api-key":"qwxxxxxxxxxxxxxxxxdv","x-randoem-id":"23xxxxey"},"retry":{"count":"3","interval":["10","10","10"]}}'
    // };

    // apiCalls.kaleyraSMSAxios
    //   .post('/messages', data, {
    //     headers: {
    //       'Content-Type': 'application/x-www-form-urlencoded'
    //     }
    //   })
    //   .then(async (response): Promise<void> => {
    //     const result = await saveOtp(
    //       Number(otpCode),
    //       mobilenumber,
    //       response.data.data[0].message_id
    //     );
    //     if (result) {
    //       sendSuccess({ res });
    //       return;
    //     } else {
    //       sendError({ res, message: 'Failed' });
    //       return;
    //     }
    //   })
    //   .catch((error) => {
    //     if (error.response) {
    //       sendError({
    //         res,
    //         code: error.response.status,
    //         data: error.response.data
    //       });
    //     }
    //     next(error);
    //   });
  }
);

export const callbackOtp = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const smsResult = req.body;
    const otp = await getOtpByMessageId(smsResult.message_id);
    if (!otp) return;
    if (smsResult.status === 'Delivered') {
      socketClient.emit('otpupdate', true, otp.mobilenumber);
    } else {
      socketClient.emit('otpupdate', false, otp.mobilenumber);
      await blackListOtp(otp.mobilenumber);
    }
    sendSuccess({ res });
    return;
  }
);

export const verifyOtp = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { otpCode, mobilenumber, userId } = req.body;

    const result = await checkOtp(otpCode, mobilenumber);
    if (result) {
      await updateOne({ _id: userId });
      sendSuccess({ res, message: 'The OTP has been verified' });
      return;
    } else {
      sendError({
        res,
        message: 'The OTP code is invaild',
        code: httpStatus.BAD_REQUEST
      });
      return;
    }
  }
);

export const verifyOtpForgotPassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { otpCode, mobilenumber } = req.body;

    const result = await checkOtp(otpCode, mobilenumber);
    if (!result) {
      sendError({
        res,
        message: 'The OTP code is invaild',
        code: httpStatus.BAD_REQUEST
      });
      return;
    }
    const exists = await getByMobile(mobilenumber);
    if (!exists) {
      sendError({
        res,
        message: 'Invalid Moblie number',
        code: httpStatus.BAD_REQUEST
      });
      return;
    }
    sendSuccess({
      res,
      message: 'The OTP has been verified',
      data: exists._id
    });
  }
);

export const updateProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    if (req.files && req.files.length) {
      req.body.photo = process.env.DOMAIN_URL + req.files[0].filename;
    }
    const result = await updateOne({ _id: req.user._id, ...req.body });
    sendSuccess({ res, data: result });
  }
);

export const resetPassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { userId, password } = req.body;
    const hashPassword = await bcrypt.hash(password, 8);
    const result = await updateOne({
      _id: userId,
      password: hashPassword
    });
    sendSuccess({ res, data: result });
  }
);
