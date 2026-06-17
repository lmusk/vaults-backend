import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
    getTotalData_s,
} from '../services/remiDashboard.service';
import { sendError, sendSuccess } from '../utils';

export const getTotalData = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = await getTotalData_s(req.body.date);
        if (!data) sendError({ res });
        sendSuccess({ res, data });
    }
);