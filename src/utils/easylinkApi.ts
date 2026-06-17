import axios from 'axios';
import qs from 'qs';
import { logAPI_analysis_s } from '../services/apiAnalysis.service';
import { Request } from 'express';
import { createPrivateKey, createSign, randomUUID, sign } from 'crypto';
import { createReadStream, readFileSync } from 'fs';
import { DIR } from '../conf';
import FormData from 'form-data';

const c_hostname = 'http://sandbox.easylink.id:9080';
const c_app_id = 'OjYQm9hQ0iHpxcKT';
const c_app_secret = 'oxrPIuh4uvtYw1OEtTFvEwCgItSoIZnq';
const c_app_key = '077be2b7-248e-4276-b10e-cd047c83a400';

const EASYLINK_API_SECRET_PATH = './src/utils/easylink_secret.key';

export const getAuth_easylink = async (authParams?: any) => {
  let hostname = authParams?.hostname || c_hostname;
  let app_id = authParams?.app_id || c_app_id;
  let app_secret = authParams?.app_secret || c_app_secret;

  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${hostname}/get-access-token`,
    headers: {
      'Content-Type': 'application/json'
    },
    data: JSON.stringify({
      app_id,
      app_secret
    })
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });

  let status = false;
  if (rdata.data.length > 0) {
    status = true;
    const access_token = rdata.data;

    return access_token;
  } else {
    return { status };
  }
};

export const createSignature = async (headers: any, body: any) => {
  const PRIVATE_KEY = readFileSync(EASYLINK_API_SECRET_PATH, 'utf8');
  const APP_KEY = c_app_key;

  const data = { ...headers, ...body };
  let formData = Object.entries(data);
  let custom = '';

  const test = formData.map((item: any[]) => {
    if (typeof item[1] == 'object') {
      item[1] = Object.entries(item[1]);
    }
    return item;
  });

  let firstSort = test.sort();

  for (let index = 0; index < firstSort.length; index++) {
    if (
      typeof firstSort[index][1] !== 'string' &&
      typeof firstSort[index][1] !== 'number'
    ) {
      const secondSort = firstSort[index][1].sort();
      for (let i = 0; i < secondSort.length; i++) {
        custom += `&${firstSort[index][0]}.${secondSort[i][0]}=${encodeURIComponent(String(secondSort[i][1]))}`;
      }
      firstSort[index] = secondSort;
    } else {
      if (index > 0) {
        custom += `&${firstSort[index][0]}=${encodeURIComponent(String(firstSort[index][1]))}`;
      } else {
        custom += `${firstSort[index][0]}=${encodeURIComponent(String(firstSort[index][1]))}`;
      }
    }
  }

  custom = custom.replace(/%20/g, '+').replace(/\//g, '%2F');

  const stringToSign = `${APP_KEY + custom + APP_KEY}`;

  console.log('stringToSign -- ', stringToSign);

  const signature = sign(
    'RSA-SHA256',
    Buffer.from(stringToSign),
    PRIVATE_KEY
  ).toString('base64');

  return signature;
};

export const get_currency_country = async () => {
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };
  const bodyparam = {};

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature
  };

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/data/countries-currencies`,
    headers
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const get_countries = async () => {
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };
  const bodyparam = {};

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature
  };

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/data/country-info`,
    headers
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const get_relationships = async () => {
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
  };
  const bodyparam = {
    "segment": "business"
  };

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    // 'Content-Type': 'application/json',
    'Authorization': `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature,
  };

  console.log(headers)

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/data/get-relationships`,
    headers,
    data: bodyparam
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  console.log(rdata)
  return rdata;
};

export const get_sources = async (destination_country: string) => {
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };
  const bodyparam = {
    destination_country,
    segment: 'business'
  };

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature
  };

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/data/get-sources-of-funds`,
    headers,
    data: bodyparam
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const get_purposes = async (destination_country: string) => {
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };
  const bodyparam = {
    destination_country,
    segment: 'business',
    beneficiary_account_type: 'bank_account'
  };

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature
  };

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/data/get-remittance-purposes`,
    headers,
    data: bodyparam
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const get_banks = async (destination_country: string) => {
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };
  const bodyparam = {
    country: destination_country
  };

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature
  };

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/data/bank-list`,
    headers,
    data: bodyparam
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const get_upload_file_key = async (upload_file: string) => {
  console.log(upload_file)
  const APP_KEY = c_app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };

  const file = createReadStream(`${DIR}/upload_vaults/${upload_file}`)
  const formData = new FormData();
  formData.append('upload_file', file);
  const bodyparam = {
  };

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink();

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature,
    'Content-Type': 'multipart/form-data'
  };


  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/upload/upload`,
    headers,
    data: formData
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
      console.log(upload_file)
    });
  return rdata;
};

export const create_transaction = async (authParams: any, transferParams: any) => {
  const APP_KEY = authParams.app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };

  const bodyparam = transferParams

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink(authParams);

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': authParams.app_key,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature,
  };

  console.log(bodyparam, ' \n', headers)

  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/transfer/create-international-transfer`,
    headers,
    data: bodyparam
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });

  const resdata = rdata;
  delete resdata.source;
  delete resdata.destination;

  let logParams = {
    pspName: authParams.pspName,
    reqUrl: config.url,
    reqData: bodyparam,
    resData: rdata?.code == 0 ? resdata : rdata,
    vaultCallbackURL: authParams.webhook
  };
  await logAPI_analysis_s(logParams, null);

  return rdata;
};

export const check_transaction = async (authParams: any, reference: string) => {
  const APP_KEY = authParams.app_key;
  const NONCE = randomUUID();
  const timestamp = new Date().getTime();

  const signerHeader = {
    'X-EasyLink-AppKey': APP_KEY,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp
  };

  const bodyparam = {reference}

  const signature = await createSignature(signerHeader, bodyparam);
  const access_token = await getAuth_easylink(authParams);

  const headers = {
    Authorization: `Bearer ${access_token}`,
    'X-EasyLink-AppKey': authParams.app_key,
    'X-EasyLink-Nonce': NONCE,
    'X-EasyLink-Timestamp': timestamp,
    'X-EasyLink-Sign': signature,
  };


  let config = {
    method: 'POST',
    maxBodyLength: Infinity,
    url: `${c_hostname}/transfer/confirm-international-transfer`,
    headers,
    data: bodyparam
  };

  let rdata: any = null;
  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
    });

  let logParams = {
    pspName: authParams.pspName,
    reqUrl: config.url,
    reqData: bodyparam,
    resData: rdata,
    vaultCallbackURL: authParams.webhook
  };
  await logAPI_analysis_s(logParams, null);

  return rdata;
};
