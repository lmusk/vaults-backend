import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getMonthlyfee,
  createMonthlyfee,
  updateMonthlyfee,
  deleteMonthlyfee,
  getLocalfee,
  createLocalfee,
  updateLocalfee,
  deleteLocalfee
} from '../services/commonfee.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const get_monthlyfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getMonthlyfee();
    sendSuccess({ res, data });
  }
);

export const create_monthlyfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const param = req.body;
    const templates = await createMonthlyfee(param);
    if (templates) {
      const data = await getMonthlyfee();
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

export const update_monthlyfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const dh = await updateMonthlyfee(params);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getMonthlyfee();
      sendSuccess({ res, message: 'Successfully updated.', data });
    }
  }
);

export const delete_monthlyfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const param = req.body;
    const dh = await deleteMonthlyfee(param.id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getMonthlyfee();
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

// local fees manage

export const get_localfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getLocalfee();
    sendSuccess({ res, data });
  }
);

export const create_localfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const param = req.body;
    const templates = await createLocalfee(param);
    if (templates) {
      const data = await getLocalfee();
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

export const update_localfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const dh = await updateLocalfee(params);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getLocalfee();
      sendSuccess({ res, message: 'Successfully updated.', data });
    }
  }
);

export const delete_localfee = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const param = req.body;
    const dh = await deleteLocalfee(param.id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getLocalfee();
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);