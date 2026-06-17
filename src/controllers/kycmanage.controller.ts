import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';


export const kyc_callback = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        // {
        //     4|api      |   applicantId: '67152d43582b3346e4cbba80',
        //     4|api      |   inspectionId: '67152d43582b3346e4cbba80',
        //     4|api      |   applicantType: 'individual',
        //     4|api      |   correlationId: 'cd0ef44ff1b94d97367af02aff525167',
        //     4|api      |   levelName: 'basic-kyc-level',
        //     4|api      |   sandboxMode: false,
        //     4|api      |   externalUserId: 'random-postman-user-lxbq0pa9t',
        //     4|api      |   type: 'applicantCreated',
        //     4|api      |   reviewStatus: 'init',
        //     4|api      |   createdAt: '2024-10-21 11:07:38+0000',
        //     4|api      |   createdAtMs: '2024-10-21 11:07:38.331',
        //     4|api      |   clientId: 'digiasia.asia'
        //     4|api      | }
        sendSuccess({ res, data:"success" });
    }
);