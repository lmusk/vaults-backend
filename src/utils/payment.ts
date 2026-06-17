import axios from 'axios';
import qs from 'qs';
import { generateHashKey } from './omnicalchash';
import { logAPI_analysis_s } from '../services/apiAnalysis.service';

const apikey = 'e25e30c2-78b2-4846-a3e9-b04867c917f5';
const salt = '750acf53058b8ed69614abf4cfce6b5762ec8134';
const merchantid = '593118';
const basicurl = 'https://api.pay5.io/v3';

//UAT
const ICE_keys = {
  // apiKey: '7Yd2IrCddOSAMu5URi9cgRCbQlFjnYmH8Zva6Q',
  // secreteKey: '1XNJEcBRmFFiCdcmpXfQrBuHW5m476AV5hEoMC',
  baseURL: 'https://payout.icepe.in'
};
const a = {
  apikey: 'lincpay_live_testap25IRtaQnWijXFqrSEXZT',
  beneficiaryDetails: { ifscCode: 'CNRB0003896' },
  purposeMessage: 'TRANSFER',
  referenceId: '1107966',
  secrete: 'secret_LincPay_TestQbAsPMjkwaaBAVeeNDsABG',
  toAccount: '120030075980',
  transferAmount: '5.00',
  transferType: 'IMPS'
};

export const fundtransfer = async (
  {
    merchant_reference_number,
    amount,
    transfer_type,
    bank_name,
    account_name,
    ifsc_code,
    account_number
  }: {
    merchant_reference_number?: string;
    amount?: string;
    transfer_type?: string;
    bank_name?: string;
    account_name?: string;
    ifsc_code?: string;
    account_number?: string;
  },
  {
    APIKey,
    SecretKey
  }: {
    APIKey: string;
    SecretKey: string;
  },
  originalUrl: string
) => {
  let hash = generateHashKey(
    {
      api_key: APIKey,
      merchant_reference_number,
      amount,
      account_name: account_name,
      account_number: account_number,
      ifsc_code: ifsc_code,
      bank_name: bank_name,
      transfer_type: transfer_type
    },
    SecretKey,
    [
      'account_name',
      'account_number',
      'amount',
      'api_key',
      'bank_name',
      'ifsc_code',
      'merchant_reference_number',
      'transfer_type'
    ]
  );
  console.log(hash);
  let data = qs.stringify({
    api_key: APIKey,
    merchant_reference_number: merchant_reference_number,
    amount: amount,
    account_name: account_name,
    account_number: account_number,
    ifsc_code: ifsc_code,
    bank_name: bank_name,
    hash: hash,
    transfer_type: transfer_type
  });
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${basicurl}/fundtransfer`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: data
  };
  console.log(config, '---');
  let rdata: any = {
    error: {
      message: 'server error'
    }
  };
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  let params = {
    pspName: 'P5',
    reqUrl: config.url,
    reqData: qs.parse(config.data),
    resData: '',
    vaultCallbackURL:
      'https://api.vaults.vc/api/v1/payout/callback/INR/omniware'
  };
  if (rdata && rdata.data) {
    params.resData = rdata;
    // params.resData = 'Transaction Successful';
    await logAPI_analysis_s(params, null);
  } else {
    params.resData = rdata.error.message;
    await logAPI_analysis_s(params, null);
  }
  return rdata;
};

export const fundtransferstatus = async ({
  merchant_reference_number,
  SecretKey,
  APIKey
}: {
  merchant_reference_number: string;
  SecretKey?: string;
  APIKey?: string;
}) => {
  let hash = generateHashKey(
    {
      api_key: APIKey,
      merchant_reference_number
    },
    salt,
    ['api_key', 'merchant_reference_number']
  );
  console.log(hash);
  let data = qs.stringify({
    api_key: APIKey,
    merchant_reference_number: merchant_reference_number,
    hash,
    secret_key: SecretKey
  });
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${basicurl}/fundtransferstatus`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: data
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
      // console.log(JSON.stringify(response.data));
    })
    .catch((error) => {
      console.error(error);
      rdata = error;
    });
  let params = {
    pspName: 'P5',
    reqUrl: config.url,
    reqData: qs.parse(config.data),
    resData: '',
    vaultCallbackURL:
      'https://api.vaults.vc/api/v1/payout/callback/INR/omniware'
  };
  console.log(rdata, '-------------->>>>>\n');
  if (rdata && rdata.data) {
    // params.resData = 'Transaction Successful';
    params.resData = rdata;
    await logAPI_analysis_s(params, null);
  } else {
    params.resData = rdata?.error?.message ?? rdata.message;
    await logAPI_analysis_s(params, null);
  }
  return rdata;
};

export const getbalance = async (API_KEY?: string) => {
  let hash = generateHashKey(
    {
      api_key: API_KEY ?? apikey
    },
    salt,
    ['api_key']
  );
  let data = qs.stringify({
    api_key: API_KEY ?? apikey,
    hash
  });
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${basicurl}/fundtransfer/getbalance`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: data
  };
  let rdata: any = null;
  let resData = '';
  await axios
    .request(config)
    .then((response) => {
      console.log(JSON.stringify(response.data));
      rdata = response.data;
      resData = response.data;
    })
    .catch((error) => {
      console.log('\n\n-----------------I am called.--------------------\n');
      console.error(error.message);
      resData = `Error message: ${error.message}`;
    });
  let params = {
    pspName: 'P5',
    reqUrl: config.url,
    reqData: qs.parse(config.data),
    vaultCallbackURL:
      'https://api.vaults.vc/api/v1/payout/callback/INR/omniware',
    resData
  };
  logAPI_analysis_s(params, null);
  return rdata;
};

export const fundtransferwhitelisting = async () => {
  let hash = generateHashKey(
    {
      api_key: apikey
    },
    salt,
    ['api_key']
  );
  console.log(hash);
  let data = qs.stringify({
    api_key: apikey,
    hash
  });
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${basicurl}/fundtransfer/fundtransferwhitelisting`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: data
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      console.log(JSON.stringify(response.data));
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const fundtransferwhitelistingteam = async () => {
  let hash = generateHashKey(
    {
      api_key: apikey
    },
    salt,
    ['api_key']
  );
  console.log(hash);
  let data = qs.stringify({
    api_key: apikey,
    hash
  });
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${basicurl}/fundtransfer/fundtransferwhitelistingteam`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: data
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      console.log(JSON.stringify(response.data));
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const getstatement = async () => {
  let hash = generateHashKey(
    {
      api_key: apikey
    },
    salt,
    ['api_key']
  );
  console.log(hash);
  let data = qs.stringify({
    api_key: apikey,
    hash
  });
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${basicurl}/fundtransfer/getbalance`,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    data: data
  };
  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      console.log(JSON.stringify(response.data));
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

// RL : https://api.pay5.io/v3/getstatement
// Parameters to be Posted

// RL : https://api.pay5.io/v3/fundtransferwhitelisting

// URL : https://api.pay5.io/v3/fundtransferwhitelistingteam
// Parameters to be Posted

// https://api.pay5.io/v3/fundtransferwhitelisting
