import axios from 'axios';
import qs from 'qs';
import { generateHashKey } from './omnicalchash';
import { logAPI_analysis_s } from '../services/apiAnalysis.service';

//UAT
const ICE_keys = {
  // apiKey: '7Yd2IrCddOSAMu5URi9cgRCbQlFjnYmH8Zva6Q',
  // secreteKey: '1XNJEcBRmFFiCdcmpXfQrBuHW5m476AV5hEoMC',
  baseURL: 'https://payout.icepe.in'
};

export const fundtransfer_ICE = async (data: any, apiAndSecret: any) => {
  let { pspName, Webhook } = apiAndSecret
  let sendingData: any = {
    apikey: apiAndSecret.APIKey,
    beneficiaryDetails: {
      ifscCode: data.ifsc_code,
      emailAddress: data.emailAddress ?? '',
      mobileNumber: data.mobileNumber ?? '',
      payeeName: data.account_name ?? ''
    },
    purposeMessage: 'TRANSFER',
    referenceId: data.merchant_reference_number,
    secrete: apiAndSecret.SecretKey,
    toAccount: data.account_number,
    transferAmount: data.amount,
    transferType: data.transfer_type,
    toUpi:""
    // ...(data.toUpi !== '' && { toUpi: data.toUpi })
  };
  const config = {
    method: 'post',
    url: `${ICE_keys.baseURL}/swipelinc-payout/core-banking/initiate-payout`,
    data: JSON.stringify(sendingData),
    headers: {
      'Content-Type': 'application/json'
    }
  };
  console.log(config);
  let rdata:any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      // rdata = error.message;
      console.error(error);
    });
    console.log(rdata,"--rdata---")
    let params = {
      pspName: pspName,
      reqUrl: config.url,
      reqData: sendingData,
      resData: rdata,
      vaultCallbackURL: 'https://api.vaults.vc/api/v1/payout/callback/icepe'
    };
    await logAPI_analysis_s(params, null);

  return rdata;
};

export const fundtransferstatus_ICE = async ({
  merchant_reference_number,
  SecretKey,
  APIKey,
  callbackTxnId,
  pspName
}: {
  merchant_reference_number: string;
  SecretKey: string;
  APIKey: string;
  callbackTxnId: string;
  pspName: string;
}) => {
  let data = JSON.stringify({
    apikey: APIKey,
    // referenceId: merchant_reference_number,
    secrete : SecretKey,
    txnId: callbackTxnId
  });
  let config = {
    method: 'post',
    url: `${ICE_keys.baseURL}/swipelinc-payout/core-banking/get-status`,
    data: data,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  let rdata: any = {};
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      rdata = error;
    });
  let params = {
    pspName: pspName,
    reqUrl: config.url,
    reqData: JSON.parse(config.data),
    resData: '',
    vaultCallbackURL: 'https://api.vaults.vc/api/v1/payout/callback/icepe'
  };
  if (rdata?.status) {
    params.resData = rdata;
    await logAPI_analysis_s(params, null);
  } else {
    params.resData = rdata?.error?.message ?? rdata.message;
    await logAPI_analysis_s(params, null);
  }
  return rdata;
};

export const getbalance_ICE = async (
  API_KEY: string,
  SecretKey: string,
  pspName: string,
  transferType: string
) => {
  let data = JSON.stringify({
    apikey: API_KEY,
    secrete: SecretKey,
    transferType: transferType
  });
  let config = {
    method: 'post',
    url: `${ICE_keys.baseURL}/swipelinc-payout/core-banking/check-balance`,
    data: data,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  console.log(config)
  let rdata: any = null;
  let resData = '';
  await axios
    .request(config)
    .then((response: any) => {
      resData = response.data;
      rdata = response.data;
    })
    .catch((error) => {
      resData = `Error message: ${error.message ?? 'Unknown error occurred while communicating with the ICEPE service.'}`;
      rdata = error;
    });
  let params = {
    pspName: pspName,
    reqUrl: config.url,
    reqData: JSON.parse(config.data),
    vaultCallbackURL: 'https://api.vaults.vc/api/v1/payout/callback/icepe',
    resData
  };
  logAPI_analysis_s(params, null);
  return rdata;
};
