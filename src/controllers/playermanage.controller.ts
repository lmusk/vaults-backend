import catchAsync from '../utils/catchasync';
import httpStatus from 'http-status';
import { Request, Response } from '../types';
import {
  create,
  deleteOne,
  getByPaginate,
  updateOne,
  resetPass,
  getPermissionById,
  getAll
} from '../services/playermanage.service';

import {
  create as createWalletModel,
  get as geteWalletModel,
} from '../services/walletmanage.service';

import {
  create as createCheckoutModel,
  getWalletCheckouts,
  getAll as getAllCheckout,
} from '../services/checkoutmanage.service';

import {
  createFinmoCustomer,
  updateFinmoCustomer,
  createFinmoWallet,
  createPayinCheckout,
} from '../services/finmomanage.service';

import { getAdmin } from '../services/usermanage.service';
import { sendError, sendSuccess } from '../utils';
import { ICheckout, Player } from '../models';
import { KYCModel } from '../models';

export const getPlayers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation } = req.body;
    const data = await getByPaginate(pagenation);
    sendSuccess({ res, data });
  }
);

export const getAllPlayers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAll();
    sendSuccess({ res, data });
  }
);

export const getAdmins = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const admins = await getAdmin(req.user);
    const data = admins.map((item) => ({ label: item.email, value: item._id }));
    sendSuccess({ res, data });
  }
);

export const createPlayer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {

    let playerParams = req.body.user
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
        code: httpStatus.UNAUTHORIZED
      });
      return;
    }

    playerParams = { ...playerParams, finmo_id: finmo_customer_id }

    const { pagenation } = req.body;

    const sh = await create(playerParams, res);
    if (sh) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const payin = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const rdata = await createPayinCheckout(params);

    if (rdata.success) {
      const { amount, currency, credit_wallet_id } = params;
      const checkoutParams: Partial<ICheckout> = {
        checkout_id: rdata.data.checkout_id,
        wallet_id: credit_wallet_id,
        amount: amount,
        currency: currency,
      }
      const sh = await createCheckoutModel(checkoutParams)

      if (sh) {
        const mdata = await getAllCheckout();
        sendSuccess({ res, data: { fdata: rdata.data, mdata: mdata } });
      } else {
        sendError({ res });
      }

    } else {
      sendError({ res, message: rdata.error.message });
    }
  }
);

export const updatePlayer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, user } = req.body;
    delete user.password;
    const sh = await updateOne(user);
    if (sh) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const editPlayerProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const sh: any = await updateFinmoCustomer(params);
    if (sh) {
      // const data = sh.type == 'individual' ? sh.individual : sh.company;
      sendSuccess({ res, data: sh });
    } else {
      sendError({ res });
    }
  }
);

export const deletePlayer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id } = req.body;
    const dh = await deleteOne(_id);
    if (dh) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const reset = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, password } = req.body;
    const updatedResult = await resetPass({ _id, password });
    if (updatedResult) {
      sendSuccess({ res });
    } else {
      sendError({ res, message: "Can't perform this action" });
    }
  }
);


export const uploadkyc = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const row = {
      front: req.files.front,
      back: req.files.back,
      playerid: req.user._id
    }
    const d = await KYCModel.create(row)
    if (d) {
      sendSuccess({ res });
    } else {
      sendError({ res, message: "Server Error." });
    }
  })
export const getkyc = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const row = await KYCModel.find({ playerid: req.user._id })
    sendSuccess({ res, data: row });
  })