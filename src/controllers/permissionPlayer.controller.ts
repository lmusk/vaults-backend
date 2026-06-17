import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { getRandomDigit } from '../utils/library';
import {
  getAll,
  deleteOne,
  getByPaginate,
  create,
  updateOne
} from '../services/permissionPlayer.service';
import { sendError, sendSuccess } from '../utils';

export const getPermissions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation } = req.body;
    const data = await getByPaginate(pagenation);
    sendSuccess({ res, data });
  }
);

export const getAllPermissions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAll(req.user);
    sendSuccess({ res, data });
  }
);

export const createPermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { title, parentId, pagenation } = req.body;
    const row = {
      title,
      id: getRandomDigit()
    };

    const result = await create(row);
    if (result) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updatePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { title, parentId, pagenation, _id } = req.body;
    const result = await updateOne({ title, _id });
    if (result) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deletePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id } = req.body;
    const dh = await deleteOne({ _id });
    if (dh) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

