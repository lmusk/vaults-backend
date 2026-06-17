import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { getRandomDigit } from '../utils/library';
import {
  getAll,
  deleteOne,
  getByPaginate,
  orderUpdate,
  create,
  updateOne
} from '../services/permission.service';

import {
  getAll as orggetAll ,
  deleteOne as orgdelete,
  getByPaginate as orggetByPaginate,
  orderUpdate as orgorderUpdate,
  create as orgcreate,
  updateOne as orgupdateOne
} from '../services/orgpermission.service';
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
    const { title, description, parentId, pagenation } = req.body;
    const row = {
      title,
      description,
      parentId,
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
    const { title, description, parentId, pagenation, _id } = req.body;
    const result = await updateOne({ title, description, parentId, _id });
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

export const orderUpdatePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id, action } = req.body;
    const dh = await orderUpdate({ _id, action });
    if (dh) {
      const data = await getByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const OrggetPermissions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation } = req.body;
    const data = await orggetByPaginate(pagenation);
    sendSuccess({ res, data });
  }
);

export const OrggetAllPermissions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await orggetAll(req.user);
    sendSuccess({ res, data });
  }
);

export const OrgcreatePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { title, description, parentId, pagenation } = req.body;
    const row = {
      title,
      description,
      parentId,
      id: getRandomDigit()
    };

    const result = await orgcreate(row);
    if (result) {
      const data = await orggetByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const OrgupdatePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { title, description, parentId, pagenation, _id } = req.body;
    const result = await orgupdateOne({ title, description, parentId, _id });
    if (result) {
      const data = await orggetByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const OrgdeletePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id } = req.body;
    const dh = await orgdelete({ _id });
    if (dh) {
      const data = await orggetByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const OrgorderUpdatePermission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id, action } = req.body;
    const dh = await orgorderUpdate({ _id, action });
    if (dh) {
      const data = await orggetByPaginate(pagenation);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);
