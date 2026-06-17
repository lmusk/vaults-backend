import httpStatus from 'http-status';
import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  getblacklistByPaginate,
  getByPaginate,
  update,
  updateblacklist,
  exportData
} from '../services/security.service';
import { sendError, sendSuccess } from '../utils';

export const getWhitelist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, query } = req.body;
    const data = await getByPaginate(pagenation, req.user, query);
    if (data) sendSuccess({ res, data });
    else sendError({ res });
  }
);

export const edit_whitelist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { data } = req.body;
    const sh = await update(data);
    if (sh) {
      sendSuccess({ res, data: { message: 'success' } });
    } else {
      sendError({ res });
    }
  }
);

export const export_whitelist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await exportData(type, req.user);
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

export const get_blacklist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, query } = req.body;
    const data = await getblacklistByPaginate(pagenation, req.user, query);
    if (data) sendSuccess({ res, data });
  }
);

export const edit_blacklist = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { data } = req.body;
    const sh = await updateblacklist(data);
    if (sh) {
      sendSuccess({ res, data: { message: 'success' } });
    } else {
      sendError({ res });
    }
  }
);
