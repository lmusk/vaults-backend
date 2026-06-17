import catchAsync from '../utils/catchasync';
import httpStatus from 'http-status';
import { Request, Response } from '../types';

import {
  create as createWalletModel,
  get as geteWalletModel,
  getAll as getAllWalletModel,
  getAllByPagination as getAllWalletByPagination,
  getBySearch,
  update
} from '../services/walletmanage.service';

import { refreshTransactionByFinmo } from '../services/finmomanage.service';

import {
  create as createCheckoutModel,
  getWalletCheckouts,
  getchartdata as getAllCheckout,
} from '../services/checkoutmanage.service';

import {
  createFinmoWallet,
  createPayinCheckout
} from '../services/finmomanage.service';

import { sendError, sendSuccess } from '../utils';
import { ICheckout } from '../models';

export const getWallet = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await geteWalletModel(req.body.customer_id);
    if (data) {
    }
    sendSuccess({ res, data });
  }
);

export const getAllWallet = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllWalletModel();
    sendSuccess({ res, data });
  }
);

export const getWalletStatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getWalletCheckouts(req.body.wallet_id);
    sendSuccess({ res, data: data });
  }
);

export const createWallet = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const wallet_data = await createFinmoWallet(params);

    if (wallet_data) {
      const { wallet_id, wallet_account } = wallet_data;

      const wallet_currencyaccount = wallet_account[0];

      const sh = await createWalletModel({
        customer_id: wallet_data.customer_id,
        wallet_id: wallet_id,
        wallet_account_id: wallet_currencyaccount.wallet_account_id,
        balance: wallet_currencyaccount.actual_balance,
        currency: wallet_currencyaccount.currency
      });

      if (sh) {
        const data = wallet_data.customer_id;
        sendSuccess({ res, data });
      } else {
        sendError({ res });
      }
    } else {
      sendError({ res });
    }
  }
);

export const getAllCheckouts = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllCheckout(req.body);
    sendSuccess({ res, data });
  }
);

export const getAllCheckoutByPagination = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllWalletByPagination(req.body.pagenation);
    sendSuccess({ res, data });
  }
);

export const getCheckoutBySearch = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getBySearch(req.body);
    sendSuccess({ res, data });
  }
);

export const refreshTransaction = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const updatedStatus: string = await refreshTransactionByFinmo(
      params.transaction_id
    );
    const sh = await update({
      transaction_id: params.transaction_id,
      status: updatedStatus
    });

    if (sh) {
      const data = await getAllWalletByPagination(pagination);
      sendSuccess({ res, data });
    }
  }
);
