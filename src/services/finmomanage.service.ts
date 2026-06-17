import apicalls from '../utils/apicalls';
import endpoint from '../utils/endpoints';
import { FxRateType, PayinType } from '../types/finmo';


export const createFinmoCustomer = async (params: any) => {

  let response: string = ''

  let finmoAPIParams = {}
  if (params.type == 'Individual') {
    finmoAPIParams = JSON.stringify({
      "type": "individual",
      "individual": {
        "first_name": params.firstname,
        "last_name": params.lastname,
        "email": params.email,
        "phone_number": params.phone_number,
        "country_of_residence": "AU"
      },
      "organization_reference_id": "sample-org-ref-2211",
    });
  } else {
    finmoAPIParams = JSON.stringify({
      "type": "company",
      "company": {
        "name": params.username,
        "registration_number": 'COMPANY00',
        "incorporation_country": "AU",
        "authorized_user": {
          "first_name": params.firstname,
          "last_name": params.lastname,
          "email": params.email,
          "phone_number": params.phone_number,
          "country_of_residence": "AU"
        }
      },
    });
  }

  await apicalls.finmoAxios.post(endpoint.customer, finmoAPIParams)
    .then(async ({ data }) => {
      response = data.data.customer_id
    })
    .catch((error) => {
      console.error(error.data)
      response = 'error'
    });
  return response
}

export const updateFinmoCustomer = async (params: any) => {

  let response: string = ''

  const customer_id = params.customer_id
  const customer_type = params.customer_type

  delete params.customer_id
  delete params.customer_type

  let finmoAPIParams = {}
  if (customer_type == 'individual') {
    finmoAPIParams = JSON.stringify({
      type: customer_type,
      individual: params,
    });
  } else {
    finmoAPIParams = JSON.stringify({
      "type": customer_type,
      "company": {
        "name": params.username,
        "registration_number": 'COMPANY00',
        "incorporation_country": "AU",
        "authorized_user": {
          "first_name": params.firstname,
          "last_name": params.lastname,
          "email": params.email,
          "country_of_residence": "AU"
        }
      },
    });
  }

  await apicalls.finmoAxios.patch(endpoint.customer + '/' + customer_id, finmoAPIParams)
    .then(async ({ data }) => {
      response = data.data
    })
    .catch((error) => {
      console.log('updated finmno customer error ---------', error.response.error)
      response = null
    });
  return response
}

export const createFinmoWallet = async (params: any) => {

  let response: any;

  const finmoAPIParams = JSON.stringify({
    customer_id: params.customer_id,
    currency: params.currency,
    metadata: {
      invoice_id: "invoice_wallet_1234",
    },
  });

  await apicalls.finmoAxios.post(endpoint.wallet, finmoAPIParams)
    .then(async ({ data }) => {
      response = data.data
    })
    .catch((error) => {
      console.log('wallet error--------', error.response.data.error)
      response = 'error.response.data.error'
    });
  return response
}

export const getFinmoCustomer = async (customer_id: string) => {
  let response: any;
  await apicalls.finmoAxios.get(endpoint.customer, { params: { customer_id: customer_id } })
    .then(async ({ data }) => {
      response = data.data
    })
    .catch((error) => {
      console.log('get finmo customer error--------', error.response.data.error)
      response = 'error.response.data.error'
    });
  return response
}

export const isWalletReady = async (customer_id: string) => {
  let response: any;
  await apicalls.finmoAxios.get(endpoint.customer + '/' + customer_id + '/is-wallet-ready', {})
    .then(async ({ data }) => {
      response = data.data
    })
    .catch((error) => {
      console.log('wallet error--------', error.response.data.error)
      response = error.response.data.error
    });
  return response
}

export const getFxRate = async (params: FxRateType) => {
  let response: any;

  const finmoParams = JSON.stringify({
    source_amount: params.source_amount,
    source_currency: params.source_amount,
    target_currency: params.source_amount
  });

  await apicalls.finmoAxios.post(endpoint.fxrate, { data: finmoParams })
    .then(async ({ data }) => {
      response = data.data
      console.log(response)
    })
    .catch((error) => {
      console.log('fx rate error--------', error.response.data)
      response = error.response.data
    });
  return response
}

export const createPayinCheckout = async (params: PayinType) => {
  let response: any
  params.redirect_url = 'bo.vaults.vc'

  params = {...params, amount:parseFloat(params.amount.toString()) }
  const finmoParams = JSON.stringify(params);

  await apicalls.finmoAxios.post(endpoint.checkout, finmoParams)
    .then(async ({ data }) => {
      response = data
    })
    .catch((error) => {
      console.log('payin checkout error--------', error.response.data)
      response = error.response.data
    });
  return response
}

export const refreshTransactionByFinmo = async (transaction_id: string) => {
  let response: any
  await apicalls.finmoAxios.get(endpoint.webhook, { params: { event_id: transaction_id } })
    .then(async ({ data }) => {
      response = data.data[0].event_detail.status
    })
    .catch((error) => {
      console.log('get finmo webhook notification error--------', error.response.data.error)
      response = 'error.response.data.error'
    });
  return response
}