import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { createVaultAccount } from '../utils/fireblock';
import { check_transaction, create_transaction, getAuth_easylink, get_relationships, get_upload_file_key } from '../utils/easylinkApi';
import { generateAccessToken_s, getVaultsKeys_s, createVaultKey_s } from '../services/vaults_api_token.service';
import { PayService } from '../models';

export const getVaultsKeys = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const response = await getVaultsKeys_s(req.user.email);

        if (response) {
            sendSuccess({ res, data: response });
        } else {
            sendError({ res, data: "Error" })
        }
    }
);

export const createVaultKey = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        const { type } = req.body
        const response = await createVaultKey_s(type, req.user.email);

        if (response) {
            sendSuccess({ res, data: response });
        } else {
            sendError({ res, code: 200, message: "This type of APP keys already exist" })
        }
    }
);

export const generateAccessToken = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        console.log(JSON.stringify(req.headers));

        const app_id = req.headers['app-id'] as string;
        const app_secret = req.headers['app-secret'] as string;

        console.log(app_id, app_secret)
        const response = await generateAccessToken_s(app_id, app_secret);

        if (response) {
            sendSuccess({ res, data: response });
        } else {
            sendError({ res, data: "Yoy are not authorized" })
        }
    }
);

export const upload_vaults_file = catchAsync(
    async (req: Request, res: Response): Promise<void> => {
        if (req.files.length < 1) {
            sendError({
                res,
                message: "Creating Failed.",
                code: httpStatus.OK
            });
            return
        }

        const file_key_data = await get_upload_file_key(req.files[0].filename)
        if (!file_key_data?.data) {
            sendError({
                res,
                data: { message: file_key_data.message },
                code: 200,
                message: 'server error'
            });
            return
        }
        sendSuccess({ res, data: file_key_data?.data });

    }
);

export const create_vault_transaction = catchAsync(
    async (req: Request, res: Response): Promise<void> => {

        try {
            const transferData = req.body

            const payoutServiceData = await PayService.findOne({
                name: { $regex: 'easylink', $options: 'i' },
                status: true
            });

            if (payoutServiceData) {
                const {
                    accountID,
                    SecretKey,
                    APIKey,
                    Webhook,
                    APIRequestURL
                } = payoutServiceData;

                let authParams: any = {};
                authParams.hostname = APIRequestURL;
                authParams.app_id = accountID;
                authParams.app_key = APIKey;
                authParams.app_secret = SecretKey;
                authParams.webhook = Webhook;
                authParams.pspName = 'Vaults-API';

                const trxData = await create_transaction(authParams, transferData)
                if(trxData?.code == 0) {
                    sendSuccess({ res, data: trxData });
                    return
                } else {
                    sendError({res, code: httpStatus.BAD_REQUEST, message: 'Invalid Parameters', data: trxData})
                }
            }
        } catch (error) {
            sendError({ res, data: 'Server error' })
        }
    }
);

export const confirm_vault_transaction = catchAsync(
    async (req: Request, res: Response): Promise<void> => {

        try {
            const { reference } = req.body

            const payoutServiceData = await PayService.findOne({
                name: { $regex: 'easylink', $options: 'i' },
                status: true
            });

            if (payoutServiceData) {
                const {
                    accountID,
                    SecretKey,
                    APIKey,
                    Webhook,
                    APIRequestURL
                } = payoutServiceData;

                let authParams: any = {};
                authParams.hostname = APIRequestURL;
                authParams.app_id = accountID;
                authParams.app_key = APIKey;
                authParams.app_secret = SecretKey;
                authParams.webhook = Webhook;
                authParams.pspName = 'Vaults-API';

                const trxData = await check_transaction(authParams, reference)
                if(trxData?.code == 0) {
                    sendSuccess({ res, data: trxData });
                    return
                } else {
                    sendError({res, code: httpStatus.BAD_REQUEST, message: 'Invalid Parameters', data: trxData})
                }
            }
        } catch (error) {
            sendError({ res, data: 'Server error' })
        }
    }
);
