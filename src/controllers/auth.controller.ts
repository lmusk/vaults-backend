import httpStatus from 'http-status';
import QRCode from 'qrcode';
import catchAsync from '../utils/catchasync';
import bcrypt from 'bcryptjs';
import { User, EFA, IUser, FPToken, ORGUser } from '../models';
import { Request, Response } from '../types';
import { ForgotPasswordToken, generateAuthTokens, decodeToken, removeToken } from '../services/token.service';
import { generateAuthTokens as orggenerateAuthTokens } from '../services/orgtoken.service';
import { create, getByEmail, is_availabel_otp } from '../services/user.service';
import { getByEmail as orggetByEmail } from '../services/orguser.service';
import { getUserPlatform, sendError, sendSuccess } from '../utils';
import { getAccessIpAddress, isExpiredPassword, objectId } from '../utils/library';
import { customerPermissionId } from '../config';
import { createAudit, getAuditByPaginate } from '../services/audit.service';
import { Schema, Types } from 'mongoose';
import nodemailer from 'nodemailer';
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'; // for handling UTC times 
import timezone from 'dayjs/plugin/timezone'; // for handling time zone
import advancedFormat from 'dayjs/plugin/advancedFormat';
// Extend dayjs with the necessary plugins  
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);
const authenticator = require('authenticator');


export const register = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    req.body.permissionId = objectId(customerPermissionId);
    const user = await create(req.body);
    const token = await generateAuthTokens(user);
    sendSuccess({
      res,
      message: 'user created successfully',
      data: { user, token }
    });
  }
);

export const changePassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const _id = req.body.id;
    const old_pass = req.body.old_pass;
    const new_pass = req.body.new_pass;
    const data: any = await User.findOne({ _id });
    if (data) {
      const compare_res = await bcrypt.compare(old_pass, data.password);
      if (compare_res) {
        const new_pass_hash: any = await bcrypt.hash(new_pass, 8);
        await User.updateOne(
          { _id },
          {
            password: new_pass_hash
          }
        );
        sendSuccess({
          res,
          message: 'password changed successfully',
          data: {}
        });
      } else {
        sendError({
          res,
          code: httpStatus.UNAUTHORIZED,
          message: 'Invalid Old Password'
        });
      }
    }
    // const token = await generateAuthTokens(user);
  }
);

export const login = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    let isOrg = false
    let user: any = await getByEmail(email);
    if (!user) {
      user = await orggetByEmail(email);
      if (!user) {
        sendError({
          res,
          code: httpStatus.UNAUTHORIZED,
          message: 'Invalid credentials'
        });
        return;
      }
      isOrg = true
    }

    const isPasswordMatch = await user.isPasswordMatch(password);
    if (!isPasswordMatch) {
      sendError({
        res,
        code: httpStatus.UNAUTHORIZED,
        message: 'Invalid credentials'
      });
      return;
    }

    // save audit data
    const frontendurl = req.headers['x-frontend-url'];
    const frontendip = getAccessIpAddress(req);

    const platform: any = getUserPlatform(req.headers['user-agent']);
    const auditParams = {
      eventType: 'USER LOGIN',
      description: Array.isArray(frontendurl) ? frontendurl[0] : frontendurl,
      userId: user._id as Schema.Types.ObjectId,
      loginIP: frontendip,
      platform: `${platform.os.short_name} ${platform.os.version} ${platform.os.platform}\n${platform.client.family}^${platform.client.version}`,
      device: `Type: ${platform.device.type}\nModel: ${platform.device.model}`,
      changedFrom: 'LOG OUT',
      changedTo: 'LOG IN',
      isOrg
    };

    await createAudit(auditParams);
    // end save audit data

    const efaData = await EFA.findOne({ userId: user._id });

    if (efaData && efaData.status) {
      sendSuccess({
        res,
        message: '2fa enabled',
        data: { id: user._id, isOrg }
      });
      return;
    }
    let token = ''
    if (isOrg) {
      token = await orggenerateAuthTokens(user);
    } else {
      token = await generateAuthTokens(user);
    }

    let user_ = {
      ...user._doc,
      isExpiredPassword: isExpiredPassword(user as any)
    }

    sendSuccess({ res, message: 'login successful', data: { user: user_, token, isOrg } });
  }
);

export const forgotpassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { email, timezone } = req.body;
    let clientTime = dayjs().tz(timezone).format('YYYY-MM-DD HH:mm:ss');
    let requestId = dayjs().tz(timezone).format('YYYYMMDDHHmmss');
    let isOrg = false
    let user: any = await getByEmail(email);
    if (!user) {
      user = await orggetByEmail(email);
      if (!user) {
        sendError({
          res,
          code: httpStatus.UNAUTHORIZED,
          message: 'No user found with this email'
        });
        return;
      }
      isOrg = true
    }

    let token = await ForgotPasswordToken(user);
    if (token) {
      let transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com', // Replace with your SMTP server  
        port: 587, // Replace with your SMTP server port (587 for TLS)  
        secure: false, // Set true for port 465, false for other ports  
        auth: {
          user: 'support@vaults.vc', // Your SMTP username  
          pass: 'wybc hhxz urpr etos', // Your SMTP password  
        },
        tls: {
          ciphers: 'SSLv3'
        },
        debug: true
      });

      let content = `
      <div style="margin: auto; width: 100%; margin-top: 30px;">
        <div style='width: 700px;  margin: 0 auto;  font-size: 13px; position: relative; font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'>
          <img src="cid:logoImage" alt="logo" style="width: 130px; height: 50px;">
          <div style="border: 1px solid gray; border-radius: 3px; padding: 30px; color: black">
            <p style="font-size: 18px;"><b>Dear `+ user.username + `,</b></p>
            <p>We received a request to reset your password at `+ clientTime + `. If you made this request, please click the link below to reset your password:</p>
            <p style="margin: 26px 0px">
              <a
                href="https://account.vaults.vc/reset-user-password?token=` + token + "&userId=" + user.id + `"
                style="
                  box-sizing: border-box;
                  font-size: 15px;
                  color: white;
                  font-weight: bold;
                  cursor: pointer;
                  text-decoration:none;
                  padding: 13px 26px;
                  background-color: #1E90FF;
                "
                >Reset password now</a
              >
            </p>
            <p style="color: #1D81EC;font-weight: 500;">If you didn’t request a password reset, please ignore this email, and your password will remain unchanged.</p>
            <p>For security purposes, this link will expire in 10 minutes.</p>
            <p>If you have any questions or need assistance, feel free to contact us at <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a>.</p>
            <p style="margin: 8px 0px; margin-top: 30px;">Best regards,</p>
            <p style="margin: 8px 0px;">Vaults Support Team,</p>
            <p style="margin: 8px 0px;">DIGIASIA BIOS</p>
            <p style="margin: 8px 0px;">Email: <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
            <p style="margin: 8px 0px; margin-bottom: 16px;">Phone: +971 4 333 8154</p>
				    <hr style="border-style: dashed; color: gray;">
            <p style="margin: 8px 0px; margin-top: 16px; color: #ae43b7; font-weight: 600;">Disclaimer: </p>
            <p style="margin: 8px 0px; color: #ae43b7;">For your security, please do not share your portal password with anyone. We will never ask for your password through email or other communication channels. If you suspect any suspicious activity on your account, please contact us immediately at <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
          </div>
        </div>
      </div>
      `

      let mailOptions = {
        from: 'support@vaults.vc', // Sender address  
        to: user.email, // List of recipients  
        subject: 'Vaults - Security Warning - Password Reset Action Needed - Request Ref.' + requestId, // Subject line  
        text: 'For you ' + clientTime, // Plain text body  
        html: content,// Optional HTML body
        attachments: [
          {
            filename: '1732543403626.png',
            path: 'http://localhost:3001/1732543403626.png', // Ensure this path is correct and accessible  
            cid: 'logoImage' // This must match the CID used in the HTML <img> tag  
          }
        ]
      };

      try {
        // Send mail  
        let info = await transporter.sendMail(mailOptions);
        console.log('Message sent: %s', info.messageId);
        sendSuccess({ res, message: 'forgotpassword request successful', data: { token } });
        return
        // res.send('Email sent successfully!');  
      } catch (error) {
        console.error('Error sending email:', error);
        sendError({
          res,
          code: httpStatus.UNAUTHORIZED,
          message: 'Forgot password request failed'
        });
        return;
        // res.status(500).send('Error sending email');  
      }
    } else {
      sendError({
        res,
        code: httpStatus.UNAUTHORIZED,
        message: 'Forgot password request failed'
      });
      return;
    }
  }
)

export const checkForgotPasswordToken = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { token, userId } = req.body;
    let isExist = await FPToken.findOne({ token, userId })
    if (!isExist) {
      sendError({
        res,
        message: 'Invalid token or user',
        code: httpStatus.BAD_REQUEST
      });
      return
    } else {
      let currentDate = new Date()
      let expireDate = new Date(isExist.expires)
      if (expireDate < currentDate) {
        sendError({
          res,
          message: 'Token expired',
          code: httpStatus.BAD_REQUEST
        });
        return
      } else {
        sendSuccess({ res, message: 'It`s possible to reset password' });
        return
      }
    }
  })

export const resetNewPassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { newPassword, token, userId, timezone } = req.body;
    let decoded: any = await decodeToken(token)
    let new_pass_hash: any = await bcrypt.hash(newPassword, 8);
    let user: any = await getByEmail(decoded.sub);
    let orguser: any = await orggetByEmail(decoded.sub)

    if (!user && !orguser) {
      sendError({
        res,
        message: 'Not found the user with that email',
        code: httpStatus.BAD_REQUEST
      });
      return
    } else {
      let clientTime = dayjs().tz(timezone).format('YYYY-MM-DD HH:mm:ss');
      let requestId = dayjs().tz(timezone).format('YYYYMMDDHHmmss');
      let transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com', // Replace with your SMTP server  
        port: 587, // Replace with your SMTP server port (587 for TLS)  
        secure: false, // Set true for port 465, false for other ports  
        auth: {
          user: 'support@vaults.vc', // Your SMTP username  
          pass: 'wybc hhxz urpr etos', // Your SMTP password  
        },
        tls: {
          ciphers: 'SSLv3'
        },
        debug: true
      });

      let content = `
      <div style="margin: auto; width: 100%; margin-top: 30px;">
        <div style='width: 700px;  margin: 0 auto;  font-size: 13px; position: relative; font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'>
          <img src="cid:logoImage" alt="logo" style="width: 130px; height: 50px;">  
          <div style="border: 1px solid gray; border-radius: 3px; padding: 30px; color: black">
            <p style="font-size: 18px;"><b>Dear `+ (user ? user.username : orguser.username) + `,</b></p>
            <p>We wanted to inform you that your password has been successfully updated at `+ clientTime + `  for your <a href="mailto: ` + (user ? user.email : orguser.email) + `"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">` + (user ? user.email : orguser.email) + `</a> account.</p>
            <p style="margin: 16px 8px">New Password:  `+ newPassword + `</p>
            <p style="color: #1D81EC;font-weight: 500;">If you did not initiate this change or suspect any unauthorized activity, please contact us immediately at <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a>.</p>
            <p >To access your account, please log in to the Vaults portal using your new password <a href="https://account.vaults.vc/login/"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">ClickHere</a></p>
            <p>Should you have any questions or need assistance, feel free to reach out to us. We’re happy to help.</p>
            <p>Thank you for your continued trust in us.</p>
            <p style="margin: 8px 0px; margin-top: 30px;">Best regards,</p>
            <p style="margin: 8px 0px;">Vaults Support Team,</p>
            <p style="margin: 8px 0px;">DIGIASIA BIOS</p>
            <p style="margin: 8px 0px;">Email: <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
            <p style="margin: 8px 0px; margin-bottom: 16px;">Phone: +971 4 333 8154</p>
            <hr style="border-style: dashed; color: gray;">
            <p style="margin: 8px 0px; margin-top: 16px; color: #ae43b7; font-weight: 600;">Disclaimer: </p>
            <p style="margin: 8px 0px; color: #ae43b7;">For your security, please do not share your portal password with anyone. We will never ask for your password through email or other communication channels. If you suspect any suspicious activity on your account, please contact us immediately at <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
          </div> 
        </div>
      </div>
      `
      let mailOptions = {
        from: 'support@vaults.vc', // Sender address  
        to: user ? user.email : orguser.email, // List of recipients  
        subject: 'Vaults - Security Alert: Your Password Has Been Changed Successfully - Request Ref.' + requestId, // Subject line  
        text: 'For you ' + clientTime, // Plain text body  
        html: content,// Optional HTML body
        attachments: [
          {
            filename: '1732543403626.png',
            path: 'http://localhost:3001/1732543403626.png', // Ensure this path is correct and accessible  
            cid: 'logoImage' // This must match the CID used in the HTML <img> tag  
          }
        ]
      };
      try {
        // Send mail  
        let info = await transporter.sendMail(mailOptions);
        console.log('Message sent: %s', info.messageId);
      } catch (error) {
        console.error('Error sending email:', error);
        sendError({
          res,
          code: httpStatus.UNAUTHORIZED,
          message: 'Forgot password request failed'
        });
        return;
      }
      if (user) {
        await User.updateOne({ email: decoded.sub, id: userId }, { password: new_pass_hash })
        sendSuccess({ res, message: 'Password reset successful', data: { email: decoded.sub } });
      } else if (orguser) {
        await ORGUser.updateOne({ email: decoded.sub, id: userId }, { password: new_pass_hash })
        sendSuccess({ res, message: 'Password reset successful', data: { email: decoded.sub } });
      }
    }
  }
)

export const logout = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { user } = req;
    if (!user) return;

    const frontendurl = req.headers['x-frontend-url'];
    const frontendip = getAccessIpAddress(req);

    const platform: any = getUserPlatform(req.headers['user-agent']);
    const auditParams = {
      eventType: 'USER LOGIN',
      description: Array.isArray(frontendurl) ? frontendurl[0] : frontendurl,
      userId: user._id as Schema.Types.ObjectId,
      loginIP: frontendip,
      platform: `${platform.os.short_name} ${platform.os.version} ${platform.os.platform}\n${platform.client.family}^${platform.client.version}`,
      device: `Type: ${platform.device.type}\nModel: ${platform.device.model}`,
      changedFrom: 'LOG IN',
      changedTo: 'LOG OUT'
    };

    await createAudit(auditParams);
    await removeToken(user);
    sendSuccess({ res, message: 'logout successful' });
  }
);

export const getUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    sendSuccess({ res, data: { user: req.user } });
  }
);

export const get_audit = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getAuditByPaginate(pagination, query);
    sendSuccess({ res, data });
  }
);

export const get2FA = catchAsync(async (req: Request, res: Response): Promise<void> => {

  const otpData = await EFA.findOne({ userId: req.body.id });
  if (otpData) {
    sendSuccess({ res, message: 'already enabled', data: {} });
    return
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
    const user = await User.findOne({ _id: req.body.id }).lean();
    const token = await generateAuthTokens(user as IUser);
    sendSuccess({ res, message: 'success', data: { data: { ...user, isExpiredPassword: isExpiredPassword(user as any) }, token } });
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

export const genderateHashPassword = async (password: string) => {
  let new_pass_hash: any = await bcrypt.hash(password, 8);
  return new_pass_hash;
}
