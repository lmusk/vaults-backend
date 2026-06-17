// import httpStatus from 'http-status';
import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { deposit_callback_payment, is_available_payment, request_payment } from '../services/paymentbilling.service';

export const process_payment = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const { amount } = req.body
        const user = req.user
        const data = await request_payment({ amount, username: user.username, userid: user._id })
        if (data) {
            sendSuccess({ res, data });
        } else {
            sendError({
                res,
                code: httpStatus.INTERNAL_SERVER_ERROR
            })
        }
    }
);

export const check_payment = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const rdata = await is_available_payment({ userid: req.user._id })
        sendSuccess({ res, data: rdata });
    }
);

export const callback_payment = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = req.body
        const rdata = await deposit_callback_payment({ trxId: data.trxId, status: data.status })
        sendSuccess({ res, data: "ok" });
    }
);
