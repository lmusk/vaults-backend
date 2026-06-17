import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getPricing,
  createPricing,
  updatePricing,
  deletePricing,
  export_pricing
} from '../services/orgprofilemanage.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

/// pricing services
export const get_price = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination } = req.body
    const data = await getPricing(pagination);
    sendSuccess({ res, data });
  }
);

export const create_price = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const templates = await createPricing(params, res);
    if (templates) {
      const data = await getPricing(pagination);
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

export const update_price = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const dh = await updatePricing(params);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getPricing(pagination);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

export const delete_price = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const dh = await deletePricing(params.id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getPricing(pagination);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

export const exportPrice = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await export_pricing(type);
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
