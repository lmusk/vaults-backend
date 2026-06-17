
import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import { createBankprovider, deleteBankprovider, exportBankProvider, getBankProviderByPaginate, getBankProviderList, updateBankprovider } from '../services/bank_provider.service';

export const get_bankProvider_list = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getBankProviderList();
    sendSuccess({ res, data });
  }
);

export const get_bankProvider = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getBankProviderByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const create_bankProvider = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination,query } = req.body;

    const user = req.user;
    const createParams = { ...params, request_user: user._id };

    const result = await createBankprovider(createParams);
    if (result) {
      const data = await getBankProviderByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const update_bankProvider = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination,query } = req.body;
    const result = await updateBankprovider(params);
    if (result) {
      const data = await getBankProviderByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const delete_bankProvider = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id, query } = req.body;
    const dh = await deleteBankprovider(_id);
    if (dh) {
      const data = await getBankProviderByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const export_bankProvider = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportBankProvider(req.body.type);
    sendSuccess({ res, data });
  }
);