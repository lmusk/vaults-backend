import axios from 'axios';
import qs from 'qs';
import { logAPI_analysis_s } from '../services/apiAnalysis.service';

const grant_type = 'password';
const client_id = 'cdp_app';
const client_secret = 'dDtuEgo91VZvVQtxQABAjAuD7CB6xKcz';
const username = 'ptreyhanputraman';
const password = 'UHRSZXlIYW5QVVRSQU1BTkA3ODZBZG1pbg';
const basicurl = 'https://drap.digitnine.com';

export const getAuth = async (
  grant_type: string,
  client_id: string,
  client_secret: string,
  username: string,
  password: string,
  api_basic_url: string
) => {
  let data = qs.stringify({
    grant_type,
    client_id,
    client_secret,
    username,
    password
  });

  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${api_basic_url}/auth/realms/cdp/protocol/openid-connect/token`,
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
    })
    .catch((error) => {
      console.error(error);
    });
  return rdata;
};

export const getDigit9Code_s = async () => {
  const auth: any = await getAuth(
    grant_type,
    client_id,
    client_secret,
    username,
    password,
    basicurl
  );

  const { access_token } = auth;

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${basicurl}/raas/masters/v1/codes`,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + access_token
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

export const createTestQuote = async (
  access_token: string,
  quotedata: any,
  api_basic_url: string
) => {
  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${api_basic_url}/amr/paas/api/v1_0/paas/quote`,
    headers: {
      'Content-Type': 'application/json',
      // sender: username,
      // channel: 'Direct',
      // company: 'company',
      // branch: '702811',
      Authorization: 'Bearer ' + access_token
    },
    data: quotedata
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

export const createTestTransaction = async ({
  client_id,
  client_secret,
  username,
  password,
  grant_type,
  pspName,
  webhook,
  api_basic_url,
  params
}: {
  client_id: string;
  client_secret: string;
  username: string;
  password: string;
  grant_type: string;
  pspName: string;
  webhook: string;
  api_basic_url: string;
  params: any;
}) => {
  const auth: any = await getAuth(
    grant_type,
    client_id,
    client_secret,
    username,
    password,
    api_basic_url
  );
  const { access_token } = auth;

  let quotedata: any = JSON.stringify({
    sending_country_code: params.sending_country_code,
    sending_currency_code: params.sending_currency_code,
    receiving_country_code: params.receiving_country_code,
    receiving_currency_code: params.receiving_currency_code,
    sending_amount: parseInt(params.sending_amount),
    service_type: params.service_type,
    receiving_mode: 'BANK',
    instrument: 'REMITTANCE',
    type: 'SEND'
  });

  const qData = await createTestQuote(access_token, quotedata, api_basic_url);

  let logdata_quote: any = JSON.parse(quotedata);
  logdata_quote = {
    grant_type,
    client_id,
    client_secret,
    username,
    password,
    ...logdata_quote
  };
  let logParams = {
    pspName: pspName,
    reqUrl: `${api_basic_url}/amr/paas/api/v1_0/paas/quote`,
    reqData: JSON.parse(quotedata),
    resData: '',
    vaultCallbackURL: webhook
  };

  if (!qData || !qData.data) {
    console.log(logParams);
    console.log('log param when create quote');
    logParams.resData = qData;
    await logAPI_analysis_s(logParams, null);
    return qData;
  }

  let trxData = JSON.stringify({
    type: 'SEND',
    source_of_income: 'BUSINESS',
    purpose_of_txn: 'P10',
    instrument: 'REMITTANCE',
    service_type: params.service_type,
    sender: {
      mobile_number: params.senderData.mobilenumber,
      first_name: params.senderData.firstname,
      last_name: params.senderData.lastname,
      date_of_birth: params.senderData?.date_of_birth || '1978-03-31',
      nationality: params.senderData.countryCode,
      sender_id: [
        {
          id_code: params.sender_IdType,
          id: params.sender_IdCode
        }
      ],
      sender_address: [
        {
          town_name: params.senderData?.town_name || 'Jakarta Selatan',
          country_code: params.senderData.countryCode
        }
      ]
    },
    receiver: {
      name: params.receiver_name,
      relation_code: '128',
      nationality: params.receiver_nationality,
      receiver_address: [
        {
          town_name: params.receiver_town,
          country_code: params.receiving_country_code
        }
      ],
      bank_details: {
        account_type_code: '1',
        iso_code: params.bankIsoCode,
        iban: params.ibanCode
      }
    },
    receiver_id: [
      {
        id_code: params.receiver_IdType,
        id: params.receiver_IdCode
      }
    ],
    transaction: {
      quote_id: qData.data.quote_id,
      sending_country_code: params.sending_country_code
    }
  });

  console.log(JSON.parse(trxData));

  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: `${api_basic_url}/amr/paas/api/v1_0/paas/createtransaction`,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + access_token
    },
    data: trxData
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

  const codeData = await getDigit9Code_s();
  const codes = codeData.data;

  let logdata = JSON.parse(config.data);
  (logdata.sendingAmount = parseInt(params.sending_amount)),
    (logParams = {
      pspName: pspName,
      reqUrl: config.url,
      reqData: logdata,
      resData: '',
      vaultCallbackURL: webhook
    });
  logdata = {
    grant_type,
    client_id,
    client_secret,
    username,
    password,
    ...logdata
  };
  if (rdata && rdata.data) {
    logParams.resData = rdata;
    // logParams.resData = 'Transaction Successful';
    await logAPI_analysis_s(logParams, null);
  } else {
    console.log(rdata);
    logParams.resData = rdata.message;
    await logAPI_analysis_s(logParams, null);
  }
  return rdata;
};

export const checkTransaction = async ({
  client_id,
  client_secret,
  username,
  password,
  grant_type,
  pspName,
  webhook,
  api_basic_url,
  trx_ref
}: {
  client_id: string;
  client_secret: string;
  username: string;
  password: string;
  grant_type: string;
  pspName: string;
  webhook: string;
  api_basic_url: string;
  trx_ref: string;
}) => {
  const auth: any = await getAuth(
    grant_type,
    client_id,
    client_secret,
    username,
    password,
    api_basic_url
  );
  const { access_token } = auth;

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${api_basic_url}/amr/paas/api/v1_0/paas/enquire-transaction?transaction_ref_number=${trx_ref}`,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + access_token
    }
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
    pspName: pspName,
    reqUrl: config.url,
    reqData: { transaction_ref_number: trx_ref },
    resData: '',
    vaultCallbackURL: webhook
  };
  console.log(rdata)
  if (rdata && rdata.data) {
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  } else {
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  }
  return rdata;
};

export const checkCredit = async ({
  client_id,
  client_secret,
  username,
  password,
  grant_type,
  pspName,
  webhook,
  api_basic_url
}: {
  client_id: string;
  client_secret: string;
  username: string;
  password: string;
  grant_type: string;
  pspName: string;
  webhook: string;
  api_basic_url: string;
}) => {
  const auth: any = await getAuth(
    grant_type,
    client_id,
    client_secret,
    username,
    password,
    api_basic_url
  );
  const { access_token } = auth;

  let config = {
    method: 'get',
    maxBodyLength: Infinity,
    url: `${api_basic_url}/raas/masters/v1/accounts/balance`,
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + access_token
    }
  };

  let rdata: any = null;

  await axios
    .request(config)
    .then((response) => {
      rdata = response.data;
    })
    .catch((error) => {
      console.error(error);
      rdata = error
    });
  
  let logParams = {
    pspName: pspName,
    reqUrl: config.url,
    reqData: { grant_type, client_id, client_secret, username, password },
    resData: '',
    vaultCallbackURL: webhook
  };
  if (rdata && rdata.data) {
    // logParams.resData = 'Credit Checked Successfully';
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  } else {
    logParams.resData = rdata;
    await logAPI_analysis_s(logParams, null);
  }
  return rdata;
};
