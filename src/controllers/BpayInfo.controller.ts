import httpStatus from 'http-status';
import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  create,
  export_bspayInfo,
  getByPaginate
} from '../services/BpayInfo.service';
import { sendError, sendSuccess } from '../utils';

export const getBpayInfo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, query } = req.body;
    const data = await getByPaginate(pagenation, req.user, query);
    sendSuccess({ res, data });
  }
);

export const createInfo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, BpayInfo } = req.body;
    BpayInfo.createdby = req.user.email;
    BpayInfo.Bemail = BpayInfo.email;

    if (!BpayInfo?.invoiceNum || !BpayInfo?.invoiceNum?.startsWith(`${BpayInfo.username}_01_`))
      BpayInfo.invoiceNum = `${BpayInfo.username}_01_${Date.now()}`;
    const sh = await create(BpayInfo, res);
    if (sh) {
      const data = await getByPaginate(pagenation, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const exportBpayInfo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await export_bspayInfo(type, req.user);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      sendSuccess({ res, message: 'Success.', data: dh });
    }
  }
);
