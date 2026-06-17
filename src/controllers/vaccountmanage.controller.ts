import catchAsync from '../utils/catchasync';
import httpStatus from 'http-status';
import { Request, Response } from '../types';

import {
  // for home view
  get as getVAccountModel,
  getAll as getAllVAccountModel,
  getDashboard as getDashboardVAccountModel,
  getAllDashboard as getDashboardAllVAccountModel,
  getTransaction as getTransactionModel,
  getAllTransaction as getAllTransactionModel,
  getVAccountByPaginate,
  createVAccount,
  updateVAccount,
  deleteVAccount,
  exportVAccount
} from '../services/vaccountmanage.service';

import { sendError, sendSuccess } from '../utils';
import { fundtransfer } from '../utils/payment';
import { get_ledgerBalance } from '../services/accountmanage.service';

export const getVAccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const me = req.user;
    const { groupType } = req.body;
    let data = [];
    if (me.permissionId.title == 'superadmin') {
      data = await getAllVAccountModel(groupType);
    } else {
      data = await getVAccountModel(me._id, groupType);
    }
    sendSuccess({ res, data });
  }
);
export const get_all_dashboard_vaccounts = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const me = req.user;
    let data = [];
    if (me.permissionId.title == 'superadmin') {
      data = await getDashboardAllVAccountModel();
    } else {
      data = await getDashboardVAccountModel(me._id);
    }
    sendSuccess({ res, data });
  }
);

export const getTransaction = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    // const { vaccount_id, dateType, status, currency } = req.body;
    // let data = [];
    // if (vaccount_id == '' && dateType == '' && status == '' && currency == '') {
    //   data = await getAllTransactionModel(req.user);
    // } else {
      // }
    const data = await getTransactionModel(req.body, req.user);
    sendSuccess({ res, data });
  }
);

export const get_vaccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const user = req.user;
    const data = await getVAccountByPaginate(pagination, user, query);
    sendSuccess({ res, data });
  }
);

export const create_vaccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, userId: user._id };

    const result = await createVAccount(createParams, res);
    if (result) {
      const data = await getVAccountByPaginate(pagination, user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const update_vaccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateVAccount(params);
    if (result) {
      const data = await getVAccountByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const export_vaccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportVAccount(req.body.type, req.user);
    sendSuccess({ res, data });
  }
);

export const get_home_data = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_ledgerBalance(req.user);
    sendSuccess({ res, data });
  }
);


export const delete_vaccount = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteVAccount(_id);
    if (dh) {
      const data = await getVAccountByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);
