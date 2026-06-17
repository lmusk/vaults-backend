import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  create,
  createSender,
  del,
  edit,
  getAllsenders,
  getAllrecipients,
  getByPaginate,
  getSendersByPaginate,
  getRecipientsByPaginate,
  getRemitPro_pspNames_s,
  createRecipient
} from '../services/payouttrx_remitPro.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import {
  Payouttrx_RemitPro,
  Payouttrx_RemitPro_Recipient,
  Payouttrx_RemitPro_Sender,
  PayService
} from '../models';
import { getAccessIpAddress } from '../utils/library';
import {
  createRemitpro_sender,
  createRemitpro_recipient,
  createRemitpro,
  checkTransaction
} from '../utils/remitProapi';
import { transitionCreate } from '../services/transition.service';

export const getRemitPros = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getByPaginate(req.body.pagenation, req.user);

    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getRemitPro_allsenders = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllsenders();

    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getRemitPro_allrecipients = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllrecipients();

    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getRemitPro_senders = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getSendersByPaginate(req.body.pagenation, req.user);

    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getRemitPro_recipients = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getRecipientsByPaginate(req.body.pagenation, req.user);

    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getRemitPro_pspNames = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getRemitPro_pspNames_s();
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const payout_sender_remitPro = async (params: any) => {
  if (!params.pspName) {
    return {
      status: false,
      message: 'Invalid Parameter'
    };
  }

  const payserviceData = await PayService.findOne({
    name: params.pspName
  });
  if (payserviceData) {
    const { accountID, APIKey, SecretKey, DigitPassword, APIRequestURL } =
      payserviceData;

    const authParams = {
      hmacSecret: accountID,
      hmacKey: APIKey,
      basicOAuth2: SecretKey,
      partnerKey: DigitPassword,
      hostname: APIRequestURL
    };
    let rdata = await createRemitpro_sender(authParams, params);
    if (rdata && rdata.response_data) {
      return {
        status: true,
        message: 'Sender Created Successful',
        senderId: rdata.response_data.id
      };
    } else {
      return {
        status: false,
        message: rdata?.response_message ?? rdata.response.data.error
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid PSP Name'
    };
  }
};

export const payout_recipient_remitPro = async (params: any) => {
  if (!params.pspName) {
    return {
      status: false,
      message: 'Invalid Parameter'
    };
  }

  const payserviceData = await PayService.findOne({
    name: params.pspName
  });
  if (payserviceData) {
    const { accountID, APIKey, SecretKey, DigitPassword, APIRequestURL } =
      payserviceData;

    const authParams = {
      hmacSecret: accountID,
      hmacKey: APIKey,
      basicOAuth2: SecretKey,
      partnerKey: DigitPassword,
      hostname: APIRequestURL
    };
    let rdata = await createRemitpro_recipient(authParams, params);
    if (rdata && rdata.response_data) {
      return {
        status: true,
        message: 'Recipient Created Successful',
        recipientId: rdata.response_data.id
      };
    } else {
      return {
        status: false,
        message: rdata.message
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid PSP Name'
    };
  }
};

export const payout_remitPro = async (params: any) => {
  if (!params.pspName) {
    return {
      status: false,
      message: 'Invalid Parameter'
    };
  }
  const payserviceData = await PayService.findOne({
    name: params.pspName
  });
  if (payserviceData) {
    const { accountID, APIKey, SecretKey, DigitPassword, APIRequestURL } =
      payserviceData;

    const authParams = {
      hmacSecret: accountID,
      hmacKey: APIKey,
      basicOAuth2: SecretKey,
      partnerKey: DigitPassword,
      hostname: APIRequestURL
    };

    params.callbackUrl = payserviceData.Webhook;
    let rdata = await createRemitpro(authParams, params);
    if (rdata && rdata.response_data) {
      return {
        status: true,
        message: 'Transaction Created Successful',
        data: rdata.response_data
      };
    } else {
      return {
        status: false,
        message: rdata.response_message
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid PSP Name'
    };
  }
};

export const addtRemitPro_senders = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {
      pspName,
      idType,
      idNumber,
      firstName,
      lastName,
      gender,
      dateOfBirth,
      placeOfBirth,
      countryId,
      provinceId,
      cityId,
      suburbId,
      areaId,
      postCode,
      address,
      domicileCountryId,
      domicileProvinceId,
      domicileCityId,
      domicilePostCode,
      domicileAddress,
      phone,
      nationality,
      email,
      idPublicationDate,
      validUntilDate,
      integrationType
    } = req.body;

    const payoutres = await payout_sender_remitPro({
      pspName,
      idType,
      idNumber,
      firstName,
      lastName,
      gender,
      dateOfBirth,
      placeOfBirth,
      countryId,
      provinceId,
      cityId,
      suburbId,
      areaId,
      postCode,
      address,
      domicileCountryId,
      domicileProvinceId,
      domicileCityId,
      domicilePostCode,
      domicileAddress,
      phone,
      nationality,
      email,
      idPublicationDate,
      validUntilDate
    });
    if (payoutres.status) {
      let createParams: any = req.body;

      createParams.request_ip = getAccessIpAddress(req);
      createParams.senderId = payoutres.senderId;
      createParams.integrationType = integrationType

      const sh = await createSender(createParams);
      if (sh) {
        sendSuccess({ res, data: { message: 'success' } });
      } else {
        sendError({ res });
      }
    } else {
      sendError({
        res,
        data: { message: payoutres.message },
        code: 200,
        message: 'server error'
      });
    }
  }
);

export const addtRemitPro_recipients = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {
      pspName,
      firstName,
      lastName,
      countryId,
      provinceId,
      cityId,
      suburbId,
      areaId,
      integrationType
    } = req.body;

    const payoutres = await payout_recipient_remitPro({
      pspName,
      firstName,
      lastName,
      countryId,
      provinceId,
      cityId,
      suburbId,
      areaId
    });
    if (payoutres.status) {
      let createParams: any = req.body;

      createParams.request_ip = getAccessIpAddress(req);
      createParams.recipientId = payoutres.recipientId;
      createParams.integrationType = integrationType;
      
      const sh = await createRecipient(createParams);
      if (sh) {
        sendSuccess({ res, data: { message: 'success' } });
      } else {
        sendError({ res });
      }
    } else {
      sendError({
        res,
        data: { message: payoutres.message },
        code: 200,
        message: 'server error'
      });
    }
  }
);

export const addtRemitPro = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {
      pspName,
      referenceId,
      bankCode,
      bankAccountNumber,
      remarks,
      amount,
      remittanceSenderId,
      remittanceRecipientId,
      sourceOfFundId,
      purposeOfFundId,
      integrationType
    } = req.body;

    const senderdata = await Payouttrx_RemitPro_Sender.findOne({
      senderId: remittanceSenderId
    });
    if (!senderdata) return sendError({ res });

    const recipientdata = await Payouttrx_RemitPro_Recipient.findOne({
      recipientId: remittanceRecipientId
    });
    if (!recipientdata) return sendError({ res });

    const payoutres = await payout_remitPro({
      pspName,
      referenceId,
      bankCode,
      bankAccountNumber,
      remarks,
      amount,
      remittanceSenderId,
      remittanceRecipientId,
      sourceOfFundId,
      purposeOfFundId
    });
    if (payoutres.status) {
      let createParams: any = req.body;

      createParams.request_ip = getAccessIpAddress(req);
      const rdata = payoutres.data;
      createParams.remittanceSenderId = senderdata._id;
      createParams.remittanceRecipientId = recipientdata._id;
      createParams.trxId = rdata.id;
      createParams.trxTotalAmount = rdata.trxTotalAmount;
      createParams.trxRates = rdata.trxRates;
      createParams.trxNumber = rdata.number;
      createParams.code = rdata.code;
      createParams.status = rdata.status;
      createParams.mtcn = rdata.mtcn;
      createParams.externalTransactionId = rdata.externalTransactionId;
      createParams.WalletTransactionId = rdata.WalletTransactionId;
      createParams.integrationType = integrationType;
      
      const sh = await create(createParams);
      if (sh) {
        sendSuccess({ res, data: { message: 'success' } });
      } else {
        sendError({ res });
      }
    } else {
      sendError({
        res,
        data: { message: payoutres.message },
        code: 200,
        message: 'server error'
      });
    }
  }
);

export const checkStatus_remitpro = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const payoutRemitproTrx = await Payouttrx_RemitPro.findOne({
      trxId: params.trxId
    });

    if (payoutRemitproTrx) {
      const payserviceData = await PayService.findOne({
        name: params.pspName
      });
      if (payserviceData) {
        const { accountID, APIKey, SecretKey, DigitPassword, APIRequestURL } =
          payserviceData;

        const authParams = {
          hmacSecret: accountID,
          hmacKey: APIKey,
          basicOAuth2: SecretKey,
          partnerKey: DigitPassword,
          hostname: APIRequestURL
        };

        let logparams: any = {}
        logparams.callbackUrl = payserviceData.Webhook;
        logparams.pspName = payserviceData.name;
        logparams.mtcn = params.mtcn;

        const rdata = await checkTransaction(authParams, logparams);

        if (rdata && rdata.response_data) {
          if (rdata.response_data.status !== params.status) {
            const row = {
              pspName: payserviceData.name,
              transactionId: params.trxId,
              previousCheckedDate: params.updatedAt,
              previousStatus: params.status,
              currentStatus: rdata.response_data.status
            };
            transitionCreate(row);
          }
          await Payouttrx_RemitPro.findByIdAndUpdate(payoutRemitproTrx._id, {
            status: rdata.response_data.status,
          });
          sendSuccess({
            res,
            data: { message: 'Transaction Successfully Checked' }
          });
        } else {
          sendError({ res });
        }
      } else {
        sendError({
          res,
          data: { message: 'No Such Payout Service' },
          code: 400,
          message: 'server error'
        });
      }
    } else {
      sendError({
        res,
        data: { message: 'No Such Transaction' },
        code: 400,
        message: 'server error'
      });
    }
  }
);
