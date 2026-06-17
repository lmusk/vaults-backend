import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import httpStatus from 'http-status';
import { sendError, sendSuccess } from '../utils';

import { getDetail } from '../services/user.service';

import { getFxRate } from '../services/finmomanage.service';

export const get_detail = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getDetail()
    sendSuccess({ res, data });
  }
);

export const get_fx_rate = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body
    const data = await getFxRate(params)
    if (data.success) {
      sendSuccess({ res, data: data.data });
    }
    else {
      sendSuccess({
        res,
        message: 'failed'
      });
    }
  }
);
