import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  create,
  del,
  edit,
  getByPaginate,
  exportData,
  getMerchant,
  DownloadTemplate,
  getPSPnames_s,
  checkStatus_s,
  checkBalance_s,
  getPSPnamesDigit9_s,
  checkValidation
} from '../services/payouttrx.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { getAccessIpAddress, getRandomDigit } from '../utils/library';
import { fundtransfer } from '../utils/payment';
import { CurrencyList, PayService } from '../models';
import { fundtransfer_ICE, getbalance_ICE } from '../utils/ice';

type APIbodyType = {
  currency: string;
  pspName?: string;
  pspTransferType?: string;
  merchant_reference_number?: string;
  amount?: Number;
  transfer_type?: string;
  bank_name?: string;
  account_name?: string;
  ifsc_code?: string;
  account_number?: string;
  merchantClientID?: string;
  emailAddress: string;
  mobileNumber: string;
  bankAccountHolderName?: string;
  toUpi?: string;
};

export const getService = catchAsync(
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

export const payout_transfer_merchant = async (
  {
    currency,
    pspName,
    pspTransferType,
    merchant_reference_number,
    amount,
    transfer_type,
    bank_name,
    account_name,
    ifsc_code,
    account_number,
    merchantClientID
  }: {
    currency: string;
    pspName?: string;
    pspTransferType?: string;
    merchant_reference_number?: string;
    amount?: Number;
    transfer_type?: string;
    bank_name?: string;
    account_name?: string;
    ifsc_code?: string;
    account_number?: string;
    merchantClientID?: string;
  },
  originalUrl: string
) => {
  const currencyData = await CurrencyList.findOne({
    $or: [{ _id: currency }, { currency: currency }]
  });
  if (!currencyData)
    return {
      status: false,
      message: 'Invalid Currency Type'
    };
  if (currencyData.currency == 'INR') {
    if (
      !merchant_reference_number ||
      !transfer_type ||
      !bank_name ||
      !account_name ||
      (!ifsc_code && !account_number)
    ) {
      return {
        status: false,
        message: 'Invalid Parameter'
      };
    }

    const merchantdata = await PayService.findOne({
      MerchantID: merchantClientID
    });
    if (merchantdata) {
      const { APIKey, SecretKey } = merchantdata;

      let rdata = await fundtransfer(
        {
          merchant_reference_number: merchant_reference_number,
          amount: Number(amount).toFixed(2),
          transfer_type,
          bank_name,
          account_name,
          ifsc_code,
          account_number
        },
        { APIKey, SecretKey },
        originalUrl
      );
      if (rdata && rdata.data) {
        return {
          status: true,
          message: 'Transaction Successful',
          internal_id: rdata.data.internal_id,
          transaction_id: rdata.data.transaction_id,
          status_str: rdata.data.status
        };
      } else {
        return {
          status: false,
          message: rdata.error.message
        };
      }
    } else {
      return {
        status: false,
        message: 'Invalid MerchantId'
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid MerchantId'
    };
  }
};

export const payout_transfer_merchant_ICE = async (
  {
    currency,
    pspName,
    merchant_reference_number,
    amount,
    transfer_type,
    bank_name,
    account_name,
    ifsc_code,
    account_number,
    emailAddress,
    mobileNumber,
    toUpi
  }: APIbodyType,
  originalUrl: string
) => {
  if (currency === 'INR') {
    if (
      !merchant_reference_number ||
      !transfer_type ||
      !bank_name ||
      !account_name ||
      (!ifsc_code && !account_number)
    ) {
      return {
        status: false,
        message: 'Invalid Parameter'
      };
    }

    const merchantdata = await PayService.findOne({
      name: pspName
    });
    if (merchantdata) {
      const { APIKey, SecretKey, name, Webhook } = merchantdata;
      let rdata: any = await fundtransfer_ICE(
        {
          merchant_reference_number: merchant_reference_number,
          amount: Number(amount).toFixed(2),
          transfer_type,
          bank_name,
          account_name,
          ifsc_code,
          account_number,
          emailAddress: emailAddress,
          mobileNumber: mobileNumber,
          toUpi: toUpi
        },
        { APIKey, SecretKey, pspName: name, Webhook }
      );
      if (rdata && rdata.status) {
        return {
          status: true,
          message: rdata?.message,
          status_str: rdata.status,
          bankReferenceNumber: rdata.referenceId,
          // statusCode: rdata.statusCode,
          txnId: rdata.txnId
        };
      } else {
        return {
          status: false,
          status_str: 'failed',
          message: rdata.message
        };
      }
    } else {
      return {
        status: false,
        message: 'Invalid MerchantId'
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid Currency Type(ICEPE service supports only INR.)'
    };
  }
};

export const addService = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let merchantRefNumber = getRandomDigit().toString();
    const {
      bankIFSCCode,
      bankAccountNumber,
      transferType,
      amountTransferred,
      bankBankName,
      bankAccountHolderName,
      merchantClientID,
      currency,
      pspName,
      pspTransferType,
      bankBranchName,
      integrationType,
      remittance_code
    } = req.body;

    const frontendip = getAccessIpAddress(req);
    const user = req.user

    const vdata = await checkValidation(frontendip, bankAccountNumber, pspName, user)

    if(!vdata.status) {
      return sendError({
        res,
        data: { message: vdata.message },
        code: 200,
        message: 'ERROR'
      });
    }

    if (pspName == 'ICEPe') {
      const payoutres = await payout_transfer_merchant_ICE(
        {
          currency: 'INR',
          pspName,
          pspTransferType,
          merchant_reference_number: merchantRefNumber,
          amount: amountTransferred,
          transfer_type: transferType,
          bank_name: bankBankName,
          account_name: bankAccountHolderName,
          ifsc_code: bankIFSCCode,
          account_number: bankAccountNumber,
          emailAddress: 'user@example.com',
          mobileNumber: '1111111111',
          toUpi: ''
        },
        req.originalUrl
      );
      if (payoutres.status) {
        const row = {
          amountTransferred,
          bankAccountHolderName,
          bankAccountNumber,
          bankBankName,
          bankBranchName,
          bankIFSCCode,
          currency,
          merchantClientID,
          pspName,
          pspTransferType: integrationType,
          transferType,
          merchantRefNumber,
          transactionID: payoutres.txnId,
          bankRefNumber: payoutres.bankReferenceNumber,
          status: payoutres.status_str,
          request_ip: getAccessIpAddress(req),
          type: 'Single-Payout',
          remittance_code
        };
        const sh = await create(row);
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
    } else {
      const payoutres = await payout_transfer_merchant(
        {
          currency,
          pspName,
          pspTransferType,
          merchant_reference_number: merchantRefNumber,
          amount: amountTransferred,
          transfer_type: transferType,
          bank_name: bankBankName,
          account_name: bankAccountHolderName,
          ifsc_code: bankIFSCCode,
          account_number: bankAccountNumber,
          merchantClientID
        },
        req.originalUrl
      );
      if (payoutres.status) {
        const row = {
          amountTransferred,
          bankAccountHolderName,
          bankAccountNumber,
          bankBankName,
          bankBranchName,
          bankIFSCCode,
          currency,
          merchantClientID,
          pspName,
          pspTransferType,
          transferType,
          merchantRefNumber,
          transactionID: payoutres.internal_id,
          bankRefNumber: payoutres.transaction_id,
          status: payoutres.status_str,
          request_ip: getAccessIpAddress(req),
          type: 'Single-Payout',
          integrationType,
          remittance_code
        };
        const sh = await create(row);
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
  }
);

export const editService = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await edit(req.body);
    if (sh) {
      sendSuccess({ res, data: { message: 'success' } });
    } else {
      sendError({ res });
    }
  }
);

export const delService = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await del(req.body._id);
    if (sh) {
      sendSuccess({ res, data: { message: 'success' } });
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

export const getPSPnames = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const isAll = req.body.isAll;
    const data = await getPSPnames_s(isAll);
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const checkBalance = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { data } = req.body;
    if (!data) return sendError({ res });
    const { merchantID, _id } = data;
    const dh = await checkBalance_s(merchantID as string, _id);
    if (!dh.status) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR,
        message: dh.message
      });
    } else {
      sendSuccess({ res, message: 'Successfully deleted.', data: dh });
    }
  }
);

export const checkBalance_icep = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const serviceData = await PayService.findOne({
      name: { $regex: 'icep', $options: 'i' }
    });
    const { name, APIKey, SecretKey } = serviceData;
    let data = await getbalance_ICE(APIKey, SecretKey, name, 'IMPS');
    if (data.statusCode != 200) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR,
        message: data.message
      });
    } else {
      sendSuccess({ res, message: 'Credit Checked Successfully.', data });
    }
  }
);

export const getPSPnamesDigit9 = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getPSPnamesDigit9_s();
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const checkStatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { merchantRfNum, merchantId, additionalData } = req.body;
    const dh = await checkStatus_s(
      merchantRfNum as string,
      merchantId as string,
      additionalData
    );
    if (!dh.isSuccess) {
      sendError({
        res,
        message: `Transaction Failed\n(${dh.message})`
      });
    } else {
      sendSuccess({ res, message: 'Successfully checked.', data: dh });
    }
  }
);

export const checkStatus_icep = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { merchantRfNum, merchantId, additionalData } = req.body;
    const dh = await checkStatus_s(
      merchantRfNum as string,
      merchantId as string,
      additionalData
    );
    if (!dh.isSuccess) {
      sendError({
        res,
        message: `Transaction Failed\n(${dh.message})`
      });
    } else {
      sendSuccess({ res, message: 'Successfully checked.', data: dh });
    }
  }
);

export const exportDownloadtemplate = catchAsync(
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

export const merchantService = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const dh = await getMerchant();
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

export const importService = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    // params
    let index = 0;
    const { params, filename } = req.body;
    for (let i in params) {
      const {
        merchantClientID,
        bankAccountHolderName,
        bankBankName,
        bankAccountNumber,
        bankBranchName,
        bankIFSCCode,
        amountTransferred,
        merchantRefNumber,
        currency,
        pspName,
        pspTransferType
      } = params[i];
      const payoutres = await payout_transfer_merchant(
        {
          currency,
          pspName,
          pspTransferType,
          merchant_reference_number: merchantRefNumber,
          amount: amountTransferred,
          transfer_type: 'transferType',
          bank_name: bankBankName,
          account_name: bankAccountHolderName,
          ifsc_code: bankIFSCCode,
          account_number: bankAccountNumber,
          merchantClientID
        },
        req.originalUrl
      );
      if (payoutres.status) {
        index++;
        const row = {
          merchantClientID,
          bankAccountHolderName,
          bankBankName,
          bankAccountNumber,
          bankBranchName,
          bankIFSCCode,
          amountTransferred,
          merchantRefNumber,
          transactionID: payoutres.internal_id,
          bankRefNumber: payoutres.transaction_id,
          status: payoutres.status_str,
          request_ip: getAccessIpAddress(req),
          error: '',
          type: 'BulkUpload-Payout',
          filename
        };
        const sh = await create(row);
      } else {
      }
    }
    if (index > 0) {
      const data = await getByPaginate(req.body.pagination, req.user);
      if (!data) sendError({ res });
      sendSuccess({ res, data, message: 'successfully Imported' });
    } else {
      sendError({
        res,
        data: { status: false, message: 'InVaild Data' },
        code: 200
      });
    }
  }
);
