import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getAll,
  getByPaginate,
  createTypeoftrx,
  changeOrderTypeoftrx,
  deleteTypeoftrx,
  editTypeoftrx,
} from '../services/typeoftrx.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const getAllTypeofTrx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAll();
    sendSuccess({ res, data });
  }
);

export const get_typeoftrx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation } = req.body;
    const data = await getByPaginate(pagenation);
    sendSuccess({ res, data });
  }
);

export const create_typeoftrx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, data } = req.body;
    const templates = await createTypeoftrx(data);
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

export const orderchange_typeoftrx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, flag, data } = req.body;
    const d = await changeOrderTypeoftrx(flag, data);
    const data_ = await getByPaginate(pagenation);
    sendSuccess({
      res,
      message: 'Datacenters loaded successfully from database.',
      data: data_
    });
  }
);

export const edit_typeoftrx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, data } = req.body;
    const templates = await editTypeoftrx(data);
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

export const delete_typeoftrx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id } = req.body;
    const dh = await deleteTypeoftrx(_id);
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

