import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  create,
  getByPaginate,
  getConnecx_pspNames_s
} from '../services/payouttrx_connecx.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import {
  Payouttrx_Connecx,
  PayouttrxDigit9,
  PayService,
  User
} from '../models';
import { getAccessIpAddress, getRandomDigit } from '../utils/library';
import { checkTransaction } from '../utils/digitapi';
import { transitionCreate } from '../services/transition.service';
import {
  checkCredit,
  checkStatus,
  create_connecx_trx,
  get_connecx_bankTypes,
  get_connecx_channelSpecs
} from '../utils/connecx';

export const getConnecx_pspNames = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getConnecx_pspNames_s();
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const getConnecx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getByPaginate(
      req.body.pagenation,
      req.user,
      req.body.query
    );
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const payout_transfer_connecx = async (params: any) => {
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
    const { APIKey, accountID, MerchantID, name, Webhook, APIRequestURL } =
      payserviceData;

    let rdata = await create_connecx_trx(
      {
        apiKey: APIKey,
        accountNumber: accountID,
        merchantId: MerchantID,
        pspName: name,
        webhook: Webhook,
        host: APIRequestURL
      },
      params
    );
    if (rdata && rdata.txnId) {
      return {
        status: true,
        message: 'Transaction Successful',
        txnId: rdata.txnId,
        status_str: rdata.status,
        txnResultCode: rdata.txnResultCode,
        processedAmount: rdata.processedAmount,
        integrationType: payserviceData.integrationType,
        accountNumber: payserviceData.accountID
      };
    } else {
      return {
        status: false,
        message: rdata.msgText
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid PSP Name'
    };
  }
};

export const addConnecx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {
      pspName,
      sending_amount,
      paymentRef,
      firstName,
      lastName,
      email,
      phoneNumber,
      bankCode,
      recipientAccountNumber
    } = req.body;

    const payoutres = await payout_transfer_connecx({
      pspName,
      paymentRef,
      txnAmount: sending_amount,
      firstName,
      lastName,
      email,
      phoneNumber,
      bankCode,
      recipientAccountNumber
    });
    if (payoutres.status) {
      let createParams: any = {
        pspName,
        integrationType: payoutres.integrationType,
        accountNumber: payoutres.accountNumber,
        txnId: payoutres.txnId,
        status: payoutres.status_str,
        txnResultCode: payoutres.txnResultCode,
        sending_amount,
        processedAmount: payoutres.processedAmount,
        paymentRef,
        firstName,
        lastName,
        phoneNumber,
        email,
        bankCode,
        recipientAccountNumber,
        request_ip: getAccessIpAddress(req),
        type: 'Single-Payout'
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
        code: 200
      });
    }
  }
);

export const checkStatus_connecx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;

    const payoutconnecxTrx = await Payouttrx_Connecx.findOne({
      txnId: params.txnId
    });

    if (payoutconnecxTrx) {
      const payservice = await PayService.findOne({
        name: payoutconnecxTrx.pspName
      });

      if (payservice) {
        const { APIKey, accountID, MerchantID, name, Webhook, APIRequestURL } =
          payservice;

        const rdata = await checkStatus(
          {
            apiKey: APIKey,
            accountNumber: accountID,
            merchantId: MerchantID,
            pspName: name,
            webhook: Webhook,
            host: APIRequestURL
          },
          params.txnId
        );

        if (rdata && rdata.status) {
          if (rdata.status !== params.status) {
            const row = {
              pspName: name,
              transactionId: params.txnId,
              previousCheckedDate: params.updatedAt,
              previousStatus: params.status,
              previousTxnResultCode: params.txnResultCode,
              currentStatus: rdata.status,
              currentTxnResultCode: rdata.txnResultCode
            };
            transitionCreate(row);
          }
          await Payouttrx_Connecx.findByIdAndUpdate(payoutconnecxTrx._id, {
            status: rdata.status,
            txnResultCode: rdata.txnResultCode
          });
          sendSuccess({
            res,
            data: { message: 'Transaction Successfully Checked' }
          });
        } else {
          sendError({
            res,
            data: { message: rdata.msgText },
            code: 200
          });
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

export const checkCredit_connecx = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payoutservice = await PayService.findOne({
      name: { $regex: 'connecx', $options: 'i' }
    });

    if (payoutservice) {
      const { APIKey, accountID, MerchantID, name, Webhook, APIRequestURL } =
        payoutservice;

      const rdata = await checkCredit({
        apiKey: APIKey,
        accountNumber: accountID,
        merchantId: MerchantID,
        pspName: name,
        webhook: Webhook,
        host: APIRequestURL
      });

      if (rdata && rdata.availableBalance) {
        sendSuccess({
          res,
          data: { data: rdata, message: 'Credit Checked Successfully' }
        });
      } else {
        sendError({
          res,
          code: 200,
          message: rdata.msgText
        });
      }
    } else {
      sendError({
        res,
        data: { message: 'No Connecx Payout Service' },
        code: 400,
        message: 'server error'
      });
    }
  }
);

export const getConnecx_bankTypes = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payoutservice = await PayService.findOne({
      name: { $regex: 'connecx', $options: 'i' }
    });
    if (payoutservice) {
      const { APIKey, accountID, MerchantID, name, Webhook, APIRequestURL } =
        payoutservice;

      const rdata = await get_connecx_bankTypes({
        apiKey: APIKey,
        accountNumber: accountID,
        merchantId: MerchantID,
        pspName: name,
        webhook: Webhook,
        host: APIRequestURL
      });

      if (rdata && rdata.banks) {
        sendSuccess({
          res,
          data: { data: rdata, message: 'BankCode Fetched Successfully' }
        });
      } else {
        sendError({
          res,
          code: 200,
          message: rdata.msgText
        });
      }
    } else {
      sendError({
        res,
        data: { message: 'No Connecx Payout Service' },
        code: 400,
        message: 'server error'
      });
    }
  }
);

export const getConnecx_channelSpecs = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const payoutservice = await PayService.findOne({
      name: { $regex: 'connecx', $options: 'i' }
    });
    if (payoutservice) {
      const { APIKey, accountID, MerchantID, name, Webhook, APIRequestURL } =
        payoutservice;

      const rdata = await get_connecx_channelSpecs({
        apiKey: APIKey,
        accountNumber: accountID,
        merchantId: MerchantID,
        pspName: name,
        webhook: Webhook,
        host: APIRequestURL
      });

      if (rdata && rdata.payoutSpecs) {
        sendSuccess({
          res,
          data: { data: rdata, message: 'BankCode Fetched Successfully' }
        });
      } else {
        sendError({
          res,
          code: 200,
          message: rdata.msgText
        });
      }
    } else {
      sendError({
        res,
        data: { message: 'No Connecx Payout Service' },
        code: 400,
        message: 'server error'
      });
    }
  }
);
