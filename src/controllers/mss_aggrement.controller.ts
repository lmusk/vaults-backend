import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
    changeMssStatus,
    checkMssStatus,
    create,
    export_Mss_aggrement,
    getByPaginate,
} from '../services/mss_aggrement.service';
import { sendError, sendSuccess } from '../utils';
import { getRandomDigit } from '../utils/library';
import httpStatus from 'http-status';
import fs from 'fs';
import { DIR } from '../conf';

export const getMss_agreement = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const { pagenation, query } = req.body;
        const data = await getByPaginate(pagenation, req.user, query);
        sendSuccess({ res, data });
    }
);

export const changeMssStatus_agreement = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const { pagenation, query, email, status } = req.body
        const isChanged = await changeMssStatus(email, status)
        const data = await getByPaginate(pagenation, req.user, query)
        sendSuccess({ res, data });
    }
);

export const checkMssStatus_agreement = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const data = await checkMssStatus(req.user)
        sendSuccess({ res, data });
    }
);

export const uploadDoc = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        let { docname, useremail, id } = req.body;
        if (!req.file) return sendError({ res });
        await fs.renameSync(`${DIR}/upload/${req.file.filename}`, `${DIR}/upload/${id}_${req.file.filename}`)
        let data = {
            docname, useremail,
            createdby: req.user.email,
            mss_email: useremail,
            doc_id: getRandomDigit(),
            doc_filename: id + '_' + req.file.filename
        }
        const sh = await create(data);
        if (sh) {
            sendSuccess({ res, data: { message: "success" } });
        } else {
            sendError({ res });
        }
    }
);
export const exportMSS_aggrement = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const { type } = req.body;
        const dh = await export_Mss_aggrement(type, req.user);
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