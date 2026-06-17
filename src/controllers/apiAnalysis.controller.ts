import { NextFunction, Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  exportAPI_analysis_s,
  getAPI_analysis_s,
  logAPI_analysis_s
} from '../services/apiAnalysis.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const getAPI_analysis = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAPI_analysis_s(
      req.body.pagenation,
      req.user,
      req.body.query
    );
    if (!data) return sendError({ res });
    sendSuccess({ res, data });
  }
);

export const logAPI_analysis = catchAsync(
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const data = await logAPI_analysis_s(
      {
        pspName: 'GO',
        reqUrl: 'www/te/sd',
        reqData: 'www: dfjk',
        vaultCallbackURL: 'www:/sdf/w3r3',
        resData: 'res: data'
      },
      req.user
    );
    //have to update this code(error code.)
    if (data) next();
    else sendError({ res });
  }
);

export const exportAPI_analysis = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await exportAPI_analysis_s(type, req.user);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      sendSuccess({ res, message: 'Successfully deleted.', data: dh });
    }
  }
);
