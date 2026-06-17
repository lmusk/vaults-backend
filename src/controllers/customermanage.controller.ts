import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { getRandomDigit } from '../utils/library';
import {
  deleteCustomer,
  getCustomerByPaginate,
  createCustomer,
  updateCustomer,
} from '../services/customermanage.service';
import { sendError, sendSuccess } from '../utils';

export const get_customer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, pagination } = req.body;
    const data = await getCustomerByPaginate(type, pagination, req.user);
    sendSuccess({ res, data });
  }
);


export const create_customer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, params, pagination } = req.body;

    const user = req.user
    const createParams = {...params, createdBy: user._id}

    const result = await createCustomer(createParams, res);
    if (result) {
      const data = await getCustomerByPaginate(type, pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const update_customer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, params, pagination } = req.body;
    const result = await updateCustomer(params);
    if (result) {
      const data = await getCustomerByPaginate(type, pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const delete_customer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, pagination, _id } = req.body;
    const dh = await deleteCustomer(_id);
    if (dh) {
      const data = await getCustomerByPaginate(type, pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);