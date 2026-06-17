import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getOrgBillinglist,
  createOrgBilling,
  updateOrgBilling,
  deleteOrgBilling,
  exportOrgBilling,
  getAllOrgBilling,
  getMinAccountBalanceFromBilling
} from '../services/organizationmanage.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

/// pricing services
export const get_org_billinglist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination } = req.body;
    const user = req.user
    const data = await getOrgBillinglist(pagination, user);
    sendSuccess({ res, data });
  }
);

export const create_org_billing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const templates = await createOrgBilling({ ...params, created_userid: req.user._id });
    if (templates) {
      const data = await getOrgBillinglist(pagination, req.user);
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

export const update_org_billing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const dh = await updateOrgBilling(params);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getOrgBillinglist(pagination, req.user);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

export const delete_org_billing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagination } = req.body;
    const dh = await deleteOrgBilling(_id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getOrgBillinglist(pagination, req.user);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

export const export_org_billing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await exportOrgBilling(type);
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

export const get_all_org_billing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllOrgBilling();
    sendSuccess({ res, data });
  }
);

export const get_minaccountbalance_from_billing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { va_accountid } = req.body;
    const data = await getMinAccountBalanceFromBilling(va_accountid);
    sendSuccess({ res, data });
  }
)