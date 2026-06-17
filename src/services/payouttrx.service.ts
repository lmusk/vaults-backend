import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { IUser, Payouttrx, PayService, transition_audit } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { fundtransferstatus, getbalance } from '../utils/payment';
import { transitionCreate } from './transition.service';
import { fundtransferstatus_ICE, getbalance_ICE } from '../utils/ice';

import {
  getblacklistByPaginate,
  getByPaginate as getWhiteList,
} from '../services/security.service';

export const checkValidation = async(
  frontendIP: string,
  bankAccountNumber: string,
  pspName: string,
  user: IUser,
) => {
  const query_whitelist = {
    ipaddress: '192.168.11.11',
    username: user.username
  }
  let returnData: any = {}
  returnData.status = true

  const whiteList: any = await getWhiteList({ page: 0, pageSize: 10 }, user, query_whitelist)
  if (whiteList.data.length == 0) {
    returnData.status = false
    returnData.message = "Failed to Create Single Payout. Your IP is not allowed"
    return returnData
  }

  const query_blacklist = {
    bankaccount: bankAccountNumber,
    username: user.username
  }
  const blacklist: any = await getblacklistByPaginate({ page: 0, pageSize: 10 }, user, query_blacklist)
  if (blacklist.data.length > 0) {
    returnData.status = false
    returnData.message = "Failed to Create Single Payout. Your Bank Account Number is not allowed"
    return returnData
  }

  const payService = await PayService.findOne({
    name: pspName
  });

  if(!payService.status) {
    returnData.status = false
    returnData.message = `Failed to Create Single Payout. Currently can't use ${pspName} service`
    return returnData
  }
  return returnData
}


const makingDateQuery = (
  keyName: string,
  startDate: string,
  endDate: string
) => {
  if (!startDate) return null;
  const fromDate = new Date(startDate);
  fromDate.setUTCHours(0, 0, 0, 0);
  // Set up the date range for the entire day in UTC
  let toDate;
  if (endDate) {
    toDate = new Date(endDate);
  } else {
    toDate = new Date(fromDate);
  }
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  return {
    [keyName]: {
      $gte: fromDate,
      $lt: toDate
    }
  };
};

export const getByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: any
) => {
  const page = params.page ?? 0;
  const limit = params.pageSize || 10;
  const skip = page * limit;
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) return false;

  if (query) {
    Object.keys(query).map((key: any) => {
      if (query[key] && key.indexOf('At') === -1 && key.indexOf('Date') === -1)
        match[key] = new RegExp(query[key] as string, 'i');
    });
    const checkedAt =
      makingDateQuery(
        'checkedAt',
        query?.checkedAt.start,
        query?.checkedAt.end
      ) ?? {};
    const remittanceDateTime =
      makingDateQuery(
        'remittanceDateTime',
        query?.remittanceDateTime.start,
        query?.remittanceDateTime.end
      ) ?? {};
    const createdAt =
      makingDateQuery(
        'createdAt',
        query?.createdAt.start,
        query?.createdAt.end
      ) ?? {};
    match = { ...match, ...checkedAt, ...remittanceDateTime, ...createdAt };
  }

  const users = await Payouttrx.aggregate([
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    },
    {
      $lookup: {
        from: 'currencylists', // The collection you're joining (currencylist)
        localField: 'currency', // The field in Payouttrx that holds the reference (currency)
        foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
        as: 'currencyM' // The field name to store the joined data
      }
    }
  ]);
  const totalCount = await Payouttrx.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: users,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const create = async (params: any): Promise<any | false> => {
  try {
    Payouttrx.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const edit = async (params: any): Promise<any | false> => {
  try {
    await Payouttrx.findByIdAndUpdate(params._id, params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const del = async (_id: string): Promise<any | false> => {
  try {
    await Payouttrx.deleteOne({ _id });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const getMerchant = async () => {
  return await PayService.find({ MerchantID: { $ne: '' } }, 'MerchantID');
};

export const getPSPnames_s = async (isAll: boolean) => {
  const data = await PayService.find({
    ...(isAll ? {} : { name: { $regex: 'inr|icep', $options: 'i' } }),
    sendercurrencyType: { $ne: '' },
    status: true
  });
  return data;
};

export const getPSPnamesDigit9_s = async () => {
  return await PayService.find(
    {
      name: { $regex: 'digit9', $options: 'i' },
      currencyType: { $ne: '' },
      status: true
    },
    'name currencyType'
  );
};

export const checkBalance_s = async (
  merchantId: string,
  _id: string
): Promise<any | false> => {
  const serviceData: any = await PayService.findOne(
    { MerchantID: merchantId /* name: 'Vaults-INR' */ },
    'APIKey'
  );
  if (!serviceData) return { status: false, message: 'Invalid PSP Name' };

  const {name, APIKey, SecretKey} = serviceData
  let savingData: any = {};

  if (name.toLowerCase().indexOf('icep') >= 0) {
    let data = await getbalance_ICE(APIKey, SecretKey, name, "UPI")
    if(data.statusCode == 200) {
      savingData.balance = data.amount
    } else {
      savingData.balance = data.message
    }
  }
  let data = await getbalance(serviceData.APIKey);
  savingData = {};
  if (data) {
    savingData.balance = data.balance;
  } else {
    savingData.balance = 'Error Occurred while communicating with INRPay.io';
  }
  await Payouttrx.findOneAndUpdate({ _id }, savingData);
  return {
    status: true
  };
};

export const checkStatus_s = async (
  MerchantRfNum: string,
  merchantId: string,
  previousData: any
): Promise<any | false> => {
  let returnData: any = { isSuccess: false };
  const { SecretKey, APIKey, name }: any = await PayService.findOne(
    { MerchantID: merchantId },
    'SecretKey APIKey name'
  );

  if (name.toLowerCase().indexOf('icep') >= 0) {
    // if payout service is "ICEPE"
    let data = await fundtransferstatus_ICE({
      merchant_reference_number: MerchantRfNum,
      SecretKey,
      APIKey,
      callbackTxnId: previousData.transactionId,
      pspName: name
    });
    returnData.data = data
    if (data && data.status) {
      let params: any = {
        checkedAt: Date.now()
      };
      params.status = data.status;
      returnData.isSuccess = true;
      returnData.message = 'Transaction checked successfully';
      await Payouttrx.updateOne({ merchantClientID: MerchantRfNum }, params);

      if (params.status !== previousData.status) {
        const row = {
          pspName: name,
          transactionId: previousData.transactionId,
          previousCheckedDate: previousData.statusCheckedAt,
          previousStatus: previousData.status,
          currentStatus: params.status
        };
        transitionCreate(row);
      }
    }
    return returnData;
  }

  // if payout service is "PAY5"
  let data = await fundtransferstatus({
    merchant_reference_number: MerchantRfNum,
    SecretKey,
    APIKey
  });

  let params: any = {
    checkedAt: Date.now()
  };
  if (data && data.data) {
    params.status = 'success';
    returnData.isSuccess = true;
    await Payouttrx.updateOne({ merchantClientID: MerchantRfNum }, params);
  } else {
    // isSuccess = false;
    returnData.isSuccess = true;
    returnData.message = data.message;
    params.status = 'FAILED';
    params.error = data.error?.message ?? data.message;
    if (
      params.error !== 'The api key field is incorrect' &&
      params.error !== 'getaddrinfo EAI_AGAIN api.INRPay.io'
    )
      await Payouttrx.updateOne({ merchantRefNumber: MerchantRfNum }, params);
    else
      return {
        isSuccess: false,
        message: params.error
      };
  }
  if (params.status !== previousData.status) {
    const row = {
      pspName: name,
      transactionId: previousData.transactionId,
      previousCheckedDate: previousData.statusCheckedAt,
      previousStatus: previousData.status,
      currentStatus: params.status
    };
    transitionCreate(row);
  }
  return returnData;
};

export const exportData = async (flag: string, user: any) => {
  if (!isSuperAdmin(user.permissionId._id)) return false;
  let statement = await Payouttrx.find();

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Payouttrx${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >Merchant Client ID</th>';
      table += '<th >Remittance DateTime</th>';
      table += '<th >Merchant Ref Number</th>';
      table += '<th >Amount Transferred</th>';
      table += '<th >Transfer Type</th>';
      table += '<th >Transaction ID</th>';
      table += '<th >Bank Ref Number</th>';
      table += '<th >Bank Account Holder Name</th>';
      table += '<th >Bank Account Number</th>';
      table += '<th >Bank IFSC Code</th>';
      table += '<th >Bank Bank Name</th>';
      table += '<th >Bank Branch Name</th>';
      table += '<th >Status</th>';
      table += '<th >Error</th>';
      table += '<th >Request Ip</th>';
      table += '<th >Created At</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.merchantClientID + '</td>';
        table += '<td>' + row.remittanceDateTime + '</td>';
        table += '<td>' + row.merchantRefNumber + '</td>';
        table += '<td>' + row.amountTransferred + '</td>';
        table += '<td>' + row.transferType + '</td>';
        table += '<td>' + row.transactionID + '</td>';
        table += '<td>' + row.bankRefNumber + '</td>';
        table += '<td>' + row.bankAccountHolderName + '</td>';
        table += '<td>' + row.bankAccountNumber + '</td>';
        table += '<td>' + row.bankIFSCCode + '</td>';
        table += '<td>' + row.bankBankName + '</td>';
        table += '<td>' + row.bankBranchName + '</td>';
        table += '<td>' + row.status + '</td>';
        table += '<td>' + row.error + '</td>';
        table += '<td>' + row.request_ip + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          merchantClientID: 'Merchant Client ID',
          remittanceDateTime: 'Remittance DateTime',
          merchantRefNumber: 'Merchant Ref Number',
          amountTransferred: 'Amount Transferred',
          transferType: 'Transfer Type',
          transactionID: 'Transaction ID',
          bankRefNumber: 'Bank Ref Number',
          bankAccountHolderName: 'Bank Account Holder Name',
          bankAccountNumber: 'Bank Account Number',
          bankIFSCCode: 'Bank IFSC Code',
          bankBankName: 'Bank Bank Name',
          bankBranchName: 'Bank Branch Name',
          status: 'Status',
          error: 'Error',
          request_ip: 'Request Ip',
          createdAt: 'Created At'
        }
      ];
      for (let i in statement) {
        rows.push({
          merchantClientID: statement[i].merchantClientID,
          remittanceDateTime: statement[i].remittanceDateTime,
          merchantRefNumber: statement[i].merchantRefNumber,
          amountTransferred: statement[i].amountTransferred,
          transferType: statement[i].transferType,
          transactionID: statement[i].transactionID,
          bankRefNumber: statement[i].bankRefNumber,
          bankAccountHolderName: statement[i].bankAccountHolderName,
          bankAccountNumber: statement[i].bankAccountNumber,
          bankIFSCCode: statement[i].bankIFSCCode,
          bankBankName: statement[i].bankBankName,
          bankBranchName: statement[i].bankBranchName,
          status: statement[i].status,
          error: statement[i].error,
          request_ip: statement[i].request_ip,
          createdAt: statement[i].createdAt
        });
      }
      filename = `Payouttrx${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const DownloadTemplate = async () => {
  let rows: any = [
    {
      merchantClientID: 'Merchant Id',
      'Beneficiary Name': 'Beneficiary Name',
      'Beneficiary Bank': 'Beneficiary Bank',
      'Beneficiary a/c No': 'Beneficiary a/c No',
      'Beneficiary Bank Branch': 'Beneficiary Bank Branch',
      'Beneficiary IFSC Code': 'Beneficiary IFSC Code',
      Amount: 'Amount',
      'Merchant Reference Number': 'Merchant Reference Number'
    }
  ];

  let filename = `FT_Bulk_Upload_Template_${new Date().valueOf()}.csv`;
  await create_csv_file(rows, filename);
  return filename;
};
