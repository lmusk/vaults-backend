import axios from 'axios';
import qs from 'qs';
import { logAPI_analysis_s } from '../services/apiAnalysis.service';
import { Request } from 'express';
import CryptoJS from 'crypto-js';
import { count } from 'console';

const c_hostname = 'https://apigw-devel.kaspro.id';
const c_basicOAuth2 =
  'ZWJhNjQ4YWIzNjFjNDEwYTk4YWYyNTg3NDM2ZmE3N2E6WXpkbE5UZzNaV0l0T0dOa1l5MDBOR1UzTFRrME1tVXRNRFl6TWpKaU1qY3lNRFV3';
const c_hmacKey =
  'eyJvcmciOiI1ZjY2YzEyMzMxODYwMjAwMDFmN2U0YjMiLCJpZCI6IjBjNDcxNDk1OGY4ZDRmZjRiOTZhMDMxN2ZiMjdjMDc0IiwiaCI6Im11cm11cjY0In0=';
const c_hmacSecret = 'NzA4NTdhYzNiZjA1NGFlYmE1ZTA3NjcwNTIzMTRiMjM=';
const c_partnerKey =
  'eyJvcmciOiI1ZjY2YzEyMzMxODYwMjAwMDFmN2U0YjMiLCJpZCI6IjRmNTc4MjBiMTc3NjQxNjhhZDFiYjVjOGM1ODBkYWQ0IiwiaCI6Im11cm11cjY0In0=';

export const getAuth = async (
  // hostname: string,
  // basicOAuth2: string,
  // hmacKey: string,
  // hmacSecret: string,
  // partnerKey: string,
  path: string,
  r_method: string,
  authParams?: any
) => {
  let basicOAuth2 = authParams?.basicOAuth2 || c_basicOAuth2;
  let hostname = authParams?.hostname || c_hostname;
  let hmacKey = authParams?.hmacKey || c_hmacKey;
  let hmacSecret = authParams?.hmacSecret || c_hmacSecret;
  let partnerKey = authParams?.partnerKey || c_partnerKey;

  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${hostname}/authentication-server/oauth/token`,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basicOAuth2}`
    },
    data: qs.stringify({
      grant_type: 'client_credentials'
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
  if (rdata.access_token) {
    status = true;
    const access_token = rdata.access_token;

    let dateRequest = new Date().toUTCString(); // date
    let url = path; //path url ex /biller-inquiry/
    let method = r_method.toLowerCase(); // method request ex post or get
    let signatureContentString =
      '(request-target): ' + method + ' ' + url + '\n';
    signatureContentString = signatureContentString + 'date: ' + dateRequest;
    var hash = CryptoJS.HmacSHA256(signatureContentString, hmacSecret);
    var hashInBase64 = CryptoJS.enc.Base64.stringify(hash);
    var hashInBase64UrlEncoded = encodeURIComponent(hashInBase64);
    var signature =
      'Signature keyId="' +
      hmacKey +
      '",algorithm="hmac-sha256",headers="(request-target) date",signature="' +
      hashInBase64UrlEncoded +
      '"';

    return {
      status,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${access_token}`,
        'Kaspro-Signature': signature,
        Date: dateRequest,
        partnerKey: partnerKey
      }
    };
  } else {
    return { status };
  }
};

export const getIdType = async () => {
  const auth = await getAuth(
    '/remitpro-api-partner-v2/api/master/id-type-data',
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    console.log(auth);
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/id-type-data`,
      headers: headers
    };
    let rdata: any = null;
    await axios
      .request(config)
      .then((response) => {
        rdata = response.data;
        console.log(rdata);
      })
      .catch((error) => {
        rdata = error;
      });
    return rdata;
  }
};

export const getCountry = async () => {
  const auth = await getAuth(
    '/remitpro-api-partner-v2/api/master/countries',
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    console.log(auth);
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/countries`,
      headers: headers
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
  }
};

export const getProvince = async (countryId: string) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/provinces/${countryId}`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    console.log(auth);
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/provinces/${countryId}`,
      headers: headers
    };
    let rdata: any = null;
    await axios
      .request(config)
      .then((response) => {
        rdata = response.data;
        console.log(rdata);
      })
      .catch((error) => {
        rdata = error;
      });
    return rdata;
  }
};

export const getCity = async (provinceId: string) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/cities/${provinceId}`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    console.log(auth);
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/cities/${provinceId}`,
      headers: headers
    };
    let rdata: any = null;
    await axios
      .request(config)
      .then((response) => {
        rdata = response.data;
        console.log(rdata);
      })
      .catch((error) => {
        rdata = error;
      });
    return rdata;
  }
};

export const getSuburb = async (cityId: string) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/suburbs/${cityId}`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    console.log(auth);
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/suburbs/${cityId}`,
      headers: headers
    };
    let rdata: any = null;
    await axios
      .request(config)
      .then((response) => {
        rdata = response.data;
        console.log(rdata);
      })
      .catch((error) => {
        rdata = error;
      });
    return rdata;
  }
};

export const getArea = async (suburbId: string) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/areas/${suburbId}`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    console.log(auth);
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/areas/${suburbId}`,
      headers: headers
    };
    let rdata: any = null;
    await axios
      .request(config)
      .then((response) => {
        rdata = response.data;
        console.log(rdata);
      })
      .catch((error) => {
        rdata = error;
      });
    return rdata;
  }
};

export const getBank = async () => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/banks`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/banks`,
      headers: headers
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
  }
};

export const getSourceOfFund = async () => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/source-of-funds/REMITPRO`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/source-of-funds/REMITPRO`,
      headers: headers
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
  }
};

export const getPurposeOfFund = async () => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/master/purpose-of-funds/REMITPRO`,
    'get'
  );
  const { status, headers } = auth;
  if (status) {
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${c_hostname}/remitpro-api-partner-v2/api/master/purpose-of-funds/REMITPRO`,
      headers: headers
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
  }
};

export const createRemitpro_sender = async (
  authParams: any,
  dataParams: any
) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/remittances/sender`,
    'post',
    authParams
  );
  const { status, headers } = auth;
  if (status) {

    dataParams.type = 'CASH_TO_ACCOUNT';

    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${authParams.hostname}/remitpro-api-partner-v2/api/remittances/sender`,
      headers: headers,
      data: JSON.stringify(dataParams)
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
  }
};

export const createRemitpro_recipient = async (
  authParams: any,
  dataParams: any
) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/remittances/recipient`,
    'post',
    authParams
  );
  const { status, headers } = auth;
  if (status) {
    dataParams.type = 'CASH_TO_ACCOUNT';

    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${authParams.hostname}/remitpro-api-partner-v2/api/remittances/recipient`,
      headers: headers,
      data: JSON.stringify(dataParams)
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
  }
};

export const createRemitpro = async (authParams: any, dataParams: any) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/transaction-cash-to-account`,
    'post',
    authParams
  );
  const { status, headers } = auth;
  if (status) {
    dataParams.type = 'CASH_TO_ACCOUNT';
    dataParams.cashier = {
      username: 'vaultsdevc'
    };

    console.log(dataParams)
    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${authParams.hostname}/remitpro-api-partner-v2/api/transaction-cash-to-account`,
      headers: headers,
      data: JSON.stringify(dataParams)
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
      pspName: dataParams.pspName,
      reqUrl: config.url,
      reqData: dataParams,
      resData: '',
      vaultCallbackURL: dataParams.callbackUrl
    };

    console.log(rdata)
    if (rdata && rdata.response_data) {
      logParams.resData = rdata;
      await logAPI_analysis_s(logParams, null);
    } else {
      logParams.resData = rdata ? rdata.response_message : 'Not Found';
      await logAPI_analysis_s(logParams, null);
    }
    return rdata;
  }
};

export const checkTransaction = async (authParams: any, params: any) => {
  const auth = await getAuth(
    `/remitpro-api-partner-v2/api/transaction-report/inquiry-transaction`,
    'post',
    authParams
  );
  const { status, headers } = auth;
  let dataParams: any = {};
  if (status) {
    dataParams.type = 'CASH_TO_ACCOUNT';
    dataParams.cashier = {
      username: 'vaultsdevc'
    };
    dataParams.mtcn = params.mtcn

    console.log(dataParams)
    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${authParams.hostname}/remitpro-api-partner-v2/api/transaction-report/inquiry-transaction`,
      headers: headers,
      data: JSON.stringify(dataParams)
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
      pspName: params.pspName,
      reqUrl: config.url,
      reqData: dataParams,
      resData: '',
      vaultCallbackURL: params.callbackUrl
    };

    if (rdata && rdata.response_data) {
      logParams.resData = (rdata);
      await logAPI_analysis_s(logParams, null);
    } else {
      logParams.resData = rdata ? rdata.response_message : 'Not Found';
      await logAPI_analysis_s(logParams, null);
    }
    return rdata;
  }
};
