import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import { getByPaginate } from '../services/transition.service';
import { sendError, sendSuccess } from '../utils';

export const getTransition = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, query } = req.body;
    const data = await getByPaginate(pagenation, req.user, query);
    if (data) return sendSuccess({ res, data });
    sendError({res, message: "Error was occurred."})
  }
);
