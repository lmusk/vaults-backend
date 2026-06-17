import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getAll,
  getByPaginate,
  createCurrency,
  changeOrderCurrency,
  deleteCurrency,
  editCurrency,
  change_credit,
  getKyclist,
  updateKycStatus,
  uploadDocuments,
  exportDocument_s,
  get_usersKYC_s,
  update_kyclist_s
} from '../services/currencyList.service';

import {
  getKyclist as getOrgUser_kyclist,
  get_usersKYC_s as get_orgUsersKyc_s
} from '../services/organisation.service';

import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { get_KYC_AccessToken } from '../utils/sumsub';
import { isSuperAdmin } from '../utils/library';

export const get_kyclist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let data: any;
    if (req.user.isOrg)
      data = await getOrgUser_kyclist(req.user, req.body.query);
    else data = await getKyclist(req.user, req.body.query);

    sendSuccess({ res, data });
  }
);

export const update_kyclist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const body = {
      [req.body.modelKeyName]: {
        filename: req.file.filename,
        createdAt: Date.now(),
        status: 'In Progress'
      },
      createdBy: req.user.email,
      userEmail: req.body.email
    };
    const condition = {
      userEmail: req.body.email
    };
    update_kyclist_s({ condition, body });
    sendSuccess({ res, data: '' });
  }
);
export const update_kycstatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user;
    if (!isSuperAdmin(user?.permissionId._id)) {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
      return
    }
    const { field, status, userEmail } = req.body;
    const sh = await updateKycStatus(field, status, userEmail, user);
    if (sh) {
      sendSuccess({ res });
    } else {
      sendError({ res });
    }
  }
);
export const validate_kyc = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, field, status, userEmail } = req.body;
    const sh = await updateKycStatus(field, status, userEmail, req.user);
    if (sh) {
      const data = await getKyclist(req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const getAllCurrency = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAll();
    sendSuccess({ res, data });
  }
);

export const get_usersKYC = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let data: any;
    if (req.user.isOrg) data = await get_orgUsersKyc_s(req.user);
    else data = await get_usersKYC_s(req.user);
    sendSuccess({ res, data });
  }
);
export const get_currencys = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation } = req.body;
    const data = await getByPaginate(pagenation);
    sendSuccess({ res, data });
  }
);

export const create_currency = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, data } = req.body;
    const templates = await createCurrency(data);
    if (templates) {
      const data = await getByPaginate(pagenation);
      sendSuccess({
        res,
        message: 'DataCenter created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const orderchange_currency = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, flag, data } = req.body;
    const d = await changeOrderCurrency(flag, data);
    const data_ = await getByPaginate(pagenation);
    sendSuccess({
      res,
      message: 'Datacenters loaded successfully from database.',
      data: data_
    });
  }
);

export const edit_currency = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, data } = req.body;
    const templates = await editCurrency(data);
    if (templates) {
      const data = await getByPaginate(pagenation);
      sendSuccess({
        res,
        message: 'DataCenter created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const delete_currency = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id } = req.body;
    const dh = await deleteCurrency(_id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getByPaginate(pagenation);
      sendSuccess({
        res,
        message: 'Datacenters loaded successfully from database.',
        data
      });
    }
  }
);

export const change_playercredit = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id, credit } = req.body;
    const sh = await change_credit(_id, credit);
    if (sh) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const upload_document = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const rdata = await uploadDocuments(req, req.user);
    if (rdata) {
      sendSuccess({ res, data: 'success' });
    } else {
      sendError({ res });
    }
  }
);

export const exportDocument = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await exportDocument_s(type);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      sendSuccess({ res, message: 'Successfully deleted.', data: dh });
    }
  }
);

export const get_kyc_token = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {token_payload} = req.body
    // const token_payload = keyName ? req.user._id + keyName : req.user._id
    const rdata = await get_KYC_AccessToken(token_payload);
    if (rdata) {
      sendSuccess({ res, data: rdata });
    } else {
      sendError({ res });
    }
  }
);
