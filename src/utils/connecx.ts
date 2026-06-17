import axios from 'axios';
import qs from 'qs';
import { logAPI_analysis_s } from '../services/apiAnalysis.service';
import { Request } from 'express';
import Crypto from 'crypto';

const CURRENCY = 'PHP';
const CHANNEL_CODE = 'SPHPCIS-1001';
const c_hostname = 'https://test.connecx.io/mxapi';
const c_merchantId = '2875811161352=';
const c_apiKey = '3sGg2ASmno7W0nWOmdqS=';
const c_accountNumber = '5538687155=';

interface AuthParamType {
  apiKey: string;
  accountNumber: string;
  merchantId: string;
  pspName: string;
  webhook: string;
  host: string;
}

export const makeAuth = (params: string[]) => {
  let totalStr = '';
  params.map((str: string) => (totalStr += str));
  return Crypto.createHash('sha256').update(totalStr).digest('hex');
};

export const create_connecx_trx = async (
  authParams: AuthParamType,
  dataParams: any
) => {
  const { apiKey, merchantId, accountNumber, pspName, webhook, host } =
    authParams;

  const requestSalt = (Math.random() + 1).toString(36).substring(7);
  const hashtoken = makeAuth([
    merchantId,
    requestSalt,
    dataParams.paymentRef,
    apiKey
  ]);

  const requestParams = {
    channelCode: CHANNEL_CODE,
    accountId: accountNumber,
    requestSalt,
    txnAmount: dataParams.txnAmount,
    txnCurrency: CURRENCY,
    paymentRef: dataParams.paymentRef,
    callbackUrl: webhook,
    resultUrl: 'https://account.vaults.vc',
    endUserInfo: {
      firstName: dataParams.firstName,
      lastName: dataParams.lastName,
      phoneNumber: dataParams.phoneNumber,
      emailAddress: dataParams.email
    },
    payInfo: {
      bankCode: dataParams.bankCode,
      recipientAccountNumber: dataParams.recipientAccountNumber
    }
  };
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${host}/mxapi/${merchantId}/bdpayout`,
    headers: {
      'Content-Type': 'application/json',
      'X-paymesh-authz': hashtoken
    },
    data: JSON.stringify(requestParams)
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      rdata = error;
    });

  let logParams = {
    pspName,
    reqUrl: config.url,
    reqData: requestParams,
    resData: '',
    vaultCallbackURL: webhook
  };

  if (rdata && rdata.txnId) {
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  } else {
    rdata = rdata.response.data;
    logParams.resData = rdata ? rdata : 'Not Found';
    await logAPI_analysis_s(logParams, null);
  }
  return rdata;
};

export const checkStatus = async (authParams: AuthParamType, txnId: string) => {
  const { apiKey, merchantId, pspName, webhook, host } =
    authParams;

  const hashtoken = makeAuth([merchantId, txnId, apiKey]);

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${host}/mxapi/${merchantId}/txn/${txnId}`,
    headers: {
      'Content-Type': 'application/json',
      'X-paymesh-authz': hashtoken
    }
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      rdata = error;
    });

  let logParams = {
    pspName,
    reqUrl: config.url,
    reqData: { txnId },
    resData: '',
    vaultCallbackURL: webhook
  };

  if (rdata && rdata.status) {
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  } else {
    rdata = rdata.response.data;
    logParams.resData = rdata ? rdata : 'Not Found';
    await logAPI_analysis_s(logParams, null);
  }
  return rdata;
};

export const checkCredit = async (authParams: AuthParamType) => {
  const { apiKey, accountNumber, merchantId, pspName, webhook, host } =
    authParams;

  const requestSalt = (Math.random() + 1).toString(36).substring(7);
  const hashtoken = makeAuth([merchantId, requestSalt, CURRENCY, apiKey]);

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${host}/mxapi/${merchantId}/balance/${CURRENCY}?requestSalt=${requestSalt}`,
    headers: {
      'Content-Type': 'application/json',
      'X-paymesh-authz': hashtoken
    }
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      rdata = error;
    });

  let logParams = {
    pspName,
    reqUrl: config.url,
    reqData: { requestSalt },
    resData: '',
    vaultCallbackURL: webhook
  };

  if (rdata && rdata.availableBalance) {
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  } else {
    rdata = rdata.response.data;
    logParams.resData = rdata ? rdata : 'Not Found';
    await logAPI_analysis_s(logParams, null);
  }
  return rdata;
};

export const get_connecx_bankTypes = async (authParams: AuthParamType) => {
  const { apiKey, merchantId, pspName, webhook, host } = authParams;

  const hashtoken = makeAuth([merchantId, CHANNEL_CODE, apiKey]);

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${host}/mxapi/${merchantId}/bankcodes/${CHANNEL_CODE}`,
    headers: {
      'Content-Type': 'application/json',
      'X-paymesh-authz': hashtoken
    }
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      rdata = error;
    });

  return rdata;
};

export const get_connecx_channelSpecs = async (authParams: AuthParamType) => {
  const { apiKey, merchantId, pspName, webhook, host } = authParams;

  const requestSalt = (Math.random() + 1).toString(36).substring(7);
  const hashtoken = makeAuth([merchantId, requestSalt, CHANNEL_CODE, apiKey]);

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${host}/mxapi/${merchantId}/channelspecs/${CHANNEL_CODE}?requestSalt=${requestSalt}`,
    headers: {
      'Content-Type': 'application/json',
      'X-paymesh-authz': hashtoken
    }
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      rdata = error;
    });

  return rdata;
};
