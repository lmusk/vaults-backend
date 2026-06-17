import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import { getProfile, sendEmialToCustomer, updateKycCpmpleteStatus, updateOne } from '../services/organisation.service';

import {
  getKyclist,
  updateKycStatus,
  uploadDocuments,
  exportDocument_s,
  get_usersKYC_s,
  update_kyclist_s
} from '../services/organisation.service';
import { get_KYC_AccessToken } from '../utils/sumsub';

import httpStatus from 'http-status';
import { isSuperAdmin } from '../utils/library';

export const updateProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const data = await updateOne(params, req.user);
    if (data) {
      sendSuccess({ res, data });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const get_profile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getProfile(req.user);
    if (data) {
      sendSuccess({ res, data });
    } else {
      sendError({
        res,
        code: 200
      });
    }
  }
);

// organization kyc part
export const get_usersKYC = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_usersKYC_s(req.user);
    sendSuccess({ res, data });
  }
);

export const get_kyclist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getKyclist(req.user, req.body.query);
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
    if (!isSuperAdmin(user.permissionId._id)) {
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

export const send_email_to_customer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;
      const sh = await sendEmialToCustomer(email);
      if (sh) {
        sendSuccess({ res });
      } else {
        sendError({ res });
      }
  }
);

export const update_kyc_complete_status = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user;
    if (!isSuperAdmin(user.permissionId._id)) {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
      return
    }
    const { id, status } = req.body;
    const sh = await updateKycCpmpleteStatus(id, status);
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
    const { token_payload } = req.body
    const rdata = await get_KYC_AccessToken(token_payload);
    if (rdata) {
      sendSuccess({ res, data: rdata });
    } else {
      sendError({ res });
    }
  }
);
