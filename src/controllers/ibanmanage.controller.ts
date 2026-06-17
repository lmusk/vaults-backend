import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getGroupByPaginate,
  getIbanGroup,
  deleteIbanGroup,
  createIbangroup,
  getAllIbangroup,

  getMappingByPaginate,
  getIbanMapping,
  deleteIbanMapping,
  createIbanmapping
} from '../services/ibanmanage.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const get_allibangroup = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllIbangroup();
    sendSuccess({ res, data });
  }
);

export const get_ibangroup = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getIbanGroup(req.body.pagenation);
    sendSuccess({ res, data });
  }
);

export const create_ibangroup = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, param } = req.body;
    const templates = await createIbangroup(param);
    if (templates) {
      const data = await getGroupByPaginate(pagination);
      sendSuccess({
        res,
        message: 'DataCenter created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      })
    }
  }
);

export const delete_ibangroup = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteIbanGroup(_id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      })
    } else {
      const data = await getGroupByPaginate(pagination);
      sendSuccess({ res, message: "Datacenters loaded successfully from database.", data })
    }
  }
);
export const get_ibanmapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getIbanMapping(req.body.pagenation);
    sendSuccess({ res, data });
  }
);

export const create_ibanmapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, param } = req.body;
    const templates = await createIbanmapping(param);
    if (templates) {
      const data = await getMappingByPaginate(pagination);
      sendSuccess({
        res,
        message: 'DataCenter created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      })
    }
  }
);

export const delete_ibanmapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteIbanMapping(_id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      })
    } else {
      const data = await getMappingByPaginate(pagination);
      sendSuccess({ res, message: "Datacenters loaded successfully from database.", data })
    }
  }
);
