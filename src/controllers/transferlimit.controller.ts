import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  get,
  create,
  edit,
  deleteTransferLimit
} from '../services/transferlimit.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const get_transferlimits = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get();
    sendSuccess({ res, data });
  }
);

export const create_transferlimit = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = req.body;
    const sh = await create(data);
    if (sh) {
      const data = await get();
      sendSuccess({
        res,
        message: 'Transfer Limit created successfully',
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

export const edit_transferlimit = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = req.body;
    const sh = await edit(data);
    if (sh) {
      const data = await get();
      sendSuccess({
        res,
        message: 'Transfer Limit updated successfully',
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

export const delete_transferlimit = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {_id} = req.body;
    const sh = await deleteTransferLimit(_id);
    if (sh) {
      const data = await get();
      sendSuccess({
        res,
        message: 'Transfer Limit deleted successfully',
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