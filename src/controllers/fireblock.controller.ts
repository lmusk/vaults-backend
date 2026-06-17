import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { createVaultAccount } from '../utils/fireblock';
import { getAuth_easylink, get_relationships } from '../utils/easylinkApi';


export const testcreatevaultsaccount = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        await createVaultAccount()
        sendSuccess({ res, data:"success" });
    }
);

export const testGetAuth = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = await getAuth_easylink()
        sendSuccess({ res, data });
    }
);

export const test_get_relations = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = await get_relationships()
        sendSuccess({ res, data });
    }
);