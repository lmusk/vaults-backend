import httpStatus from 'http-status';
import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  create,
  delete_IBAN_ass_s,
  export_IBAN_s,
  getByPaginate,
  getIBANList,
  update_IBAN_ass_s
} from '../services/client_user_IBAN_association.service';
import { sendError, sendSuccess } from '../utils';

export const get_IBAN_ass = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, query } = req.body;
    const data = await getByPaginate(pagenation, req.user, query);
    sendSuccess({ res, data });
  }
);

export const get_IBAN_ass_list = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getIBANList();
    sendSuccess({ res, data });
  }
);

export const create_IBAN_ass = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, updatingData } = req.body;
    const sh = await create(updatingData);
    if (sh.status) {
      const data = await getByPaginate(pagenation, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res, message: sh.message });
    }
  }
);

export const update_IBAN_ass = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, updatingData } = req.body;
    const sh = await update_IBAN_ass_s(updatingData);
    if (sh.status) {
      const data = await getByPaginate(pagenation, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res, message: sh.message });
    }
  }
);


export const delete_IBAN_ass = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id } = req.body;
    const sh = await delete_IBAN_ass_s(_id);
    if (sh.status) {
      const data = await getByPaginate(pagenation, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res, message: sh.message });
    }
  }
);
export const export_IBAN_ass = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await export_IBAN_s(type, req.user);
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
