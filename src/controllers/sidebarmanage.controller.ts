import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import { IUser } from '../models';
import {
  get,
  create,
  deleteOne,
  getByUser,
  orderUpdate,
  updateOne
} from '../services/sidebar.service';
import {
  getByUser as orggetByUser,
} from '../services/orgsidebar.service';
import { sendError, sendSuccess } from '../utils';

export const getSidebars = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get();
    sendSuccess({ res, data });
  }
);

export const getSidebarsByUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    if (req.user.isOrg) {
      const data:any = await orggetByUser({
        user: req.user as IUser
      });
      sendSuccess({ res, data });
      
    } else {
      const data:any = await getByUser({
        user: req.user as IUser
      });
      sendSuccess({ res, data });
    }
  }
);

export const createSidebar = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sidebaritem = req.body;

    const sh = await create(sidebaritem);
    if (sh) {
      const data = await get();
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updateSidebar = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { item, _id } = req.body;
    const up = await updateOne({ item, _id });
    if (up) {
      const data = await get();
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const orderUpdateSidebar = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, action } = req.body;
    const dh = await orderUpdate({ _id, action });
    if (dh) {
      const data = await get();
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteSidebar = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const dh = await deleteOne(req.body._id);
    if (dh) {
      const data = await get();
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);
