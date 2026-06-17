import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  create,
  del,
  edit,
  getByPaginate,
  DownloadTemplate,
  exportData
} from '../services/payouttrxDigit9.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { PayouttrxDigit9, PayService, User } from '../models';
import { getAccessIpAddress, getRandomDigit } from '../utils/library';
import {
  getDigit9Code_s,
  createTestQuote,
  createTestTransaction,
  checkTransaction,
  checkCredit
} from '../utils/digitapi';
import { transitionCreate } from '../services/transition.service';

export const getDigit9Code = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getDigit9Code_s();
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getServiceDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getByPaginate(req.body.pagenation, req.user, req.body.query);
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const payout_transfer_digit9 = async (params: any) => {
  const senderData = await User.findOne({
    _id: params.senderCustomer
  });
  if (!senderData) return;

  params.senderData = senderData;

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
    const {
      APIKey,
      SecretKey,
      DigitUsername,
      DigitPassword,
      DigitGrantType,
      name,
      Webhook,
      APIRequestURL
    } = payserviceData;

    params.sending_country_code = payserviceData.senderCountryCode;
    params.sending_currency_code = payserviceData.sendercurrencyType;
    params.receiving_country_code = payserviceData.receiverCountryCode;
    params.receiving_currency_code = payserviceData.receivercurrencyType;
    params.receiving_currency_code = payserviceData.receivercurrencyType;

    let rdata = await createTestTransaction({
      client_id: APIKey,
      client_secret: SecretKey,
      username: DigitUsername,
      password: DigitPassword,
      grant_type: DigitGrantType,
      pspName: name,
      webhook: Webhook,
      api_basic_url: APIRequestURL,
      params: params
    });
    if (rdata && rdata.data) {
      return {
        status: true,
        message: 'Transaction Successful',
        transaction_ref_number: rdata.data.transaction_ref_number,
        status_str: rdata.status,
        expires_at_gmt: rdata.data.expires_at_gmt,
        integrationType: payserviceData.integrationType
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

export const addServiceDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let merchantRefNumber = getRandomDigit().toString();
    const {
      currency,
      pspName,
      pspTransferType,
      sending_country_code,
      sending_currency_code,
      receiving_country_code,
      receiving_currency_code,
      sending_amount,
      receiving_mode,
      instrument,
      type,
      source_of_income,
      purpose_of_txn,
      service_type,
      senderCustomer,
      sender_IdType,
      sender_IdCode,
      receiver_name,
      receiver_nationality,
      receiver_IdType,
      receiver_IdCode,
      receiver_town,
      receiver_countrycode,
      bankAccType,
      bankIsoCode,
      ibanCode,
      integrationType,
      remittance_code
    } = req.body;

    const payoutres = await payout_transfer_digit9({
      currency,
      pspName,
      pspTransferType,
      sending_country_code,
      sending_currency_code,
      receiving_country_code,
      receiving_currency_code,
      sending_amount,
      receiving_mode,
      instrument,
      type,
      source_of_income,
      purpose_of_txn,
      service_type,
      senderCustomer,
      sender_IdType,
      sender_IdCode,
      receiver_name,
      receiver_nationality,
      receiver_IdType,
      receiver_IdCode,
      receiver_town,
      receiver_countrycode,
      bankAccType,
      bankIsoCode,
      ibanCode
    });
    if (payoutres.status) {
      let createParams: any = {
        pspName: pspName,
        senderCustomer: senderCustomer,
        sendingAmount: sending_amount,
        source_of_income: source_of_income,
        purpose_of_txn: purpose_of_txn,
        service_type: service_type,
        senderIdType: sender_IdType,
        senderIdNumber: sender_IdCode,
        receiver_name: receiver_name,
        receiver_nationality: receiver_nationality,
        receiverIdType: receiver_IdType,
        receiverIdNumber: receiver_IdCode,
        receiver_town: receiver_town,
        bank_iso_code: bankIsoCode,
        bank_iban: ibanCode,
        status: payoutres.status_str,
        substatus: payoutres.status_str,
        transaction_ref_number: payoutres.transaction_ref_number,
        expires_at_gmt: payoutres.expires_at_gmt,
        request_ip: getAccessIpAddress(req),
        type: 'Single-Payout',
        integrationType : integrationType ?? payoutres.integrationType ,
        remittance_code
      };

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

export const editServiceDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await edit(req.body);
    if (sh) {
      sendSuccess({ res, data: { message: 'success' } });
    } else {
      sendError({ res });
    }
  }
);
export const delServiceDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await del(req.body._id);
    if (sh) {
      sendSuccess({ res, data: { message: 'success' } });
    } else {
      sendError({ res });
    }
  }
);

export const exportdownloadtemplateDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await DownloadTemplate();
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

export const exportServiceDigit9 = catchAsync(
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

export const checkStatusDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const payoutdigitTrx = await PayouttrxDigit9.findOne({
      transaction_ref_number: params.transaction_ref_number
    });

    if (payoutdigitTrx) {
      const payservice = await PayService.findOne({
        name: payoutdigitTrx.pspName
      });

      if (payservice) {
        const {
          APIKey,
          SecretKey,
          DigitUsername,
          DigitPassword,
          DigitGrantType,
          name,
          Webhook,
          APIRequestURL
        } = payservice;

        const rdata = await checkTransaction({
          client_id: APIKey,
          client_secret: SecretKey,
          username: DigitUsername,
          password: DigitPassword,
          grant_type: DigitGrantType,
          pspName: name,
          webhook: Webhook,
          api_basic_url: APIRequestURL,
          trx_ref: params.transaction_ref_number
        });

        if (rdata && rdata.data) {

          if (rdata.data.state !== params.status) {
            const row = {
              pspName: name,
              transactionId: params.transaction_ref_number,
              previousCheckedDate: params.updatedAt,
              previousStatus: params.status,
              currentStatus: rdata.data.state
            };
            transitionCreate(row);
          }
          await PayouttrxDigit9.findByIdAndUpdate(payoutdigitTrx._id, {
            status: rdata.data.state,
            substatus: rdata.data.sub_state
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

export const checkCreditDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const digit9Service = await PayService.findOne({
      name: { $regex: 'digit9', $options: 'i' },
      status: true
    });

    if (digit9Service) {
      const {
        APIKey,
        SecretKey,
        DigitUsername,
        DigitPassword,
        DigitGrantType,
        name,
        Webhook,
        APIRequestURL
      } = digit9Service;

      const rdata = await checkCredit({
        client_id: APIKey,
        client_secret: SecretKey,
        username: DigitUsername,
        password: DigitPassword,
        grant_type: DigitGrantType,
        pspName: name,
        webhook: Webhook,
        api_basic_url: APIRequestURL,
      });

      if (rdata && rdata.data) {

        sendSuccess({
          res,
          data: { credit: rdata.data, message: 'Credit Checked Successfully' }
        });
      } else {
        sendError({ res });
      }
    } else {
      sendError({
        res,
        data: { message: 'No Digit9 Payout Service' },
        code: 400,
        message: 'server error'
      });
    }
  }
);
