import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
    create,
    del,
    edit,
    getByPaginate,
    exportData,
    get_allService,
    changeStatus_s
} from '../services/payService.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const getService = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = await getByPaginate(req.body.pagenation, req.user, req.body.query);
        if (!data) sendError({ res });
        sendSuccess({ res, data });
    }
);

export const getAllService = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = await get_allService();
        if (!data) sendError({ res });
        sendSuccess({ res, data });
    }
);

export const addService = catchAsync(
    async (req: Request, res: Response): Promise<void> => {

        const sh = await create(req.body);
        if (sh) {
            sendSuccess({ res, data: { message: "success" } });
        } else {
            sendError({ res });
        }
    }
);
export const editService = catchAsync(
    async (req: Request, res: Response): Promise<void> => {

        const sh = await edit(req.body);
        if (sh) {
            sendSuccess({ res, data: { message: "success" } });
        } else {
            sendError({ res });
        }
    }
);
export const delService = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const sh = await del(req.body._id)
        if (sh) {
            sendSuccess({ res, data: { message: "success" } });
        } else {
            sendError({ res });
        }
    }
);

export const exportService = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const { type } = req.body;
        const dh = await exportData(type, req.user);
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

export const changeStatus = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const sh = await changeStatus_s(req.body._id)
        if (sh) {
            sendSuccess({ res, data: { message: "success" } });
        } else {
            sendError({ res });
        }
    }
);