import catchAsync from '../utils/catchasync';
import httpStatus from 'http-status';
import { Request, Response } from '../types';

import {
  // for home view
  get_va as getVaults_vaModel,
  getAll_va as getAllVAModel,
  getDashboard_va as getDashboardVAModel,
  getAllDashboard_va as getDashboardAllVAModel,
  getTransaction_va as getTransactionModel,
  getAllTransaction_va as getAllTransactionModel,
  getVAByPaginate,
  createVA,
  updateVA,
  deleteVA,
  exportVA,
  balance_update,
  getVaultsVaAll,
  getMasterVaultsVaAll,
  getAccountNumberGenerate,
  validateAccountNumber,
  exportVAReport,
  getVAByPaginateReport
} from '../services/vaultsVA.service';

import { sendError, sendSuccess } from '../utils';

export const getVAccount_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const me = req.user;
    const { groupType } = req.body;
    let data = [];
    if (me.permissionId.title == 'superadmin') {
      data = await getAllVAModel(groupType);
    } else {
      data = await getVaults_vaModel(me._id, groupType);
    }
    sendSuccess({ res, data });
  }
);
export const get_all_dashboard_vaccounts_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const me = req.user;
    let data = [];
    if (me.permissionId.title == 'superadmin') {
      data = await getDashboardAllVAModel();
    } else {
      data = await getDashboardVAModel(me._id);
    }
    sendSuccess({ res, data });
  }
);

export const getTransaction_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { vaccount_id, dateType, status, currency } = req.body;
    let data = [];
    if (vaccount_id == '' && dateType == '' && status == '' && currency == '') {
      data = await getAllTransactionModel(req.user);
    } else {
      data = await getTransactionModel(req.body, req.user);
    }
    sendSuccess({ res, data });
  }
);

export const get_vaults_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const user = req.user;
    const data = await getVAByPaginate(pagination, user, query);
    sendSuccess({ res, data });
  }
);

export const get_vaults_va_report = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const user = req.user;
    const data = await getVAByPaginateReport(pagination, user, query);
    sendSuccess({ res, data });
  }
);

export const get_vaults_va_all = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user;
    const data = await getVaultsVaAll(user);
    sendSuccess({ res, data });
  }
);

export const get_mastervaults_va_all = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user;
    const data = await getMasterVaultsVaAll(user);
    sendSuccess({ res, data });
  }
);

export const create_vaults_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination,query } = req.body;

    const user = req.user;
    const createParams = { ...params, userId: user._id };

    const result = await createVA(createParams, res);
    if (result) {
      const data = await getVAByPaginate(pagination, user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const update_vaults_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination,query } = req.body;
    const result = await updateVA(params);
    if (result) {
      const data = await getVAByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const export_vaults_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportVA(req.body.type, req.user);
    sendSuccess({ res, data });
  }
);

export const export_vaults_va_report = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportVAReport(req.body.type, req.user);
    sendSuccess({ res, data });
  }
);

export const delete_vaults_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id, query } = req.body;
    const dh = await deleteVA(_id);
    if (dh) {
      const data = await getVAByPaginate(pagination, req.user,query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updateBalance_vaults_va = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagination, balance, query } = req.body;
    const result = await balance_update(balance, _id, 0);
    if (result) {
      const data = await getVAByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const get_accountNumber = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAccountNumberGenerate(req.body);
    sendSuccess({ res, data });
  }
);

export const validate_accountNumber = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {accountnumber} = req.body
    const data = await validateAccountNumber(accountnumber);
    sendSuccess({ res, data });
  }
);
