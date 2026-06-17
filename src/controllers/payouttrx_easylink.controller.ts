import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  getPSPnamesEasylink_s,
  create,
  getByPaginate,
  DownloadTemplate,
  exportData
} from '../services/payouttrx_easylink.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { PayService, Payee, Payouttrx_easylink, User, VaultsVA } from '../models';
import { getAccessIpAddress, getRandomDigit } from '../utils/library';
import {
  check_transaction,
  create_transaction,
  // checkCredit
} from '../utils/easylinkApi';
import { transitionCreate } from '../services/transition.service';
import { randomUUID } from 'crypto';
import { get_upload_file_key } from '../utils/easylinkApi';
import { getCountryISO3 } from 'ts-country-iso-2-to-3'

export const getPSPnamesEasylink = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getPSPnamesEasylink_s();
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);
export const getServiceEasylink = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getByPaginate(req.body.pagenation, req.user, req.body.query);
    if (!data) sendError({ res });
    sendSuccess({ res, data });
  }
);

export const payout_transfer_easylink = async (pspName: string, params: any) => {
  const payserviceData = await PayService.findOne({
    name: pspName
  });
  if (payserviceData) {
    const {
      accountID,
      SecretKey,
      APIKey,
      Webhook,
      APIRequestURL
    } = payserviceData;

    let authParams: any = {};
    authParams.hostname = APIRequestURL;
    authParams.app_id = accountID;
    authParams.app_key = APIKey;
    authParams.app_secret = SecretKey;
    authParams.webhook = Webhook;
    authParams.pspName = pspName;

    let rdata = await create_transaction(authParams, params);
    console.log(rdata)
    if (rdata && rdata.code == 0) {
      return {
        status: true,
        message: 'Transaction Successful',
        data: rdata.data,
        integrationType: payserviceData.integrationType
      };
    } else {
      return {
        status: false,
        message: rdata.message
      };
    }
  } else {
    return {
      status: false,
      message: 'Invalid PSP Name'
    };
  }
};

export const addServiceEasylink = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    // let merchantRefNumber = getRandomDigit().toString();
    const {
      pspName,
      vaultsVA,
      destination_amount,
      payee,
      email,
      relation,
      relation_code,
      purpose,
      purpose_code,
      source_of_income,
      source_of_income_code
    } = JSON.parse(req.body.transferData);

    try {

      const payeeData = await Payee.findById(payee).populate('currency')
      const vaultsVAData = await VaultsVA.findById(vaultsVA)

      const file_key_data = await get_upload_file_key(req.files.file)
      if (!file_key_data?.data) {
        sendError({
          res,
          data: { message: file_key_data.message },
          code: 200,
          message: 'server error'
        });
        return
      }

      const transferData = {
        transaction: {
          destination_country: getCountryISO3(payeeData.bank_country),
          destination_currency: payeeData.currency.currency,
          destination_amount
        },
        source: {
          segment: 'business',
          address_country: getCountryISO3(payeeData.sender_country_of_incorporation),
          address_city: payeeData.sender_com_city,
          address_line: payeeData.sender_address1,
          company_name: payeeData.sender_company_name,
          company_trading_name: payeeData.sender_company_name,
          company_registration_number: payeeData.sender_registration_num,
          company_registration_country: getCountryISO3(payeeData.sender_country_of_incorporation),
        },
        destination: {
          segment: "business",
          beneficiary_account_type: "Bank Account",
          bank: payeeData.bank_name,
          email,
          swift_code: payeeData.bic_swift,
          bank_account_number: payeeData.bank_account_num,
          company_name: payeeData.receiver_company_name,
          address_country: getCountryISO3(payeeData.receiver_country_of_incorporation),
          address_city: payeeData.receiver_com_city,
          address_line: payeeData.receiver_address1,
          relation,
          relation_code,
          purpose,
          purpose_code,
          source_of_income,
          source_of_income_code,
          contract_key: file_key_data.data.file_key
        },
        reference: randomUUID()
      }

      const pspName_url = req.url.split('-')[1]
      const easylink_service = await PayService.findOne({
        name: { $regex: pspName_url, $options: 'i' },
        status: true
      });

      console.log(easylink_service)

      const payoutres = await payout_transfer_easylink(easylink_service.name, transferData);
      if (payoutres.status) {
        let createParams: any = {
          vaultsVA: vaultsVAData._id,
          pspName: easylink_service.name,
          integrationType: payoutres.integrationType,
          request_ip: getAccessIpAddress(req),
          ...payoutres.data
        };

        const sh = await create(createParams);
        // const sh = payoutres.data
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
        return
      }
    } catch (error) {
      sendError({
        res,
        data: { message: 'Invalid Parameter' },
        code: 200,
        message: 'server error'
      });
      return
    }
  }
);

// export const exportdownloadtemplateEasylink = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const { type } = req.body;
//     const dh = await DownloadTemplate();
//     if (!dh) {
//       sendError({
//         res,
//         code: httpStatus.INTERNAL_SERVER_ERROR
//       });
//     } else {
//       sendSuccess({ res, message: 'Successfully deleted.', data: dh });
//     }
//   }
// );

// export const exportServiceEasylink = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const { type } = req.body;
//     const dh = await exportData(type, req.user);
//     if (!dh) {
//       sendError({
//         res,
//         code: httpStatus.INTERNAL_SERVER_ERROR
//       });
//     } else {
//       sendSuccess({ res, message: 'Successfully deleted.', data: dh });
//     }
//   }
// );

export const checkStatus_easylink = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const reference = req.body.reference;
    const payoutEasylinkTrx = await Payouttrx_easylink.findOne({
      reference
    });

    if (payoutEasylinkTrx) {
      const payservice = await PayService.findOne({
        name: payoutEasylinkTrx.pspName
      });

      if (payservice) {
        const {
          accountID,
          SecretKey,
          APIKey,
          Webhook,
          APIRequestURL
        } = payservice;

        let authParams: any = {};
        authParams.hostname = APIRequestURL;
        authParams.app_id = accountID;
        authParams.app_key = APIKey;
        authParams.app_secret = SecretKey;
        authParams.webhook = Webhook;
        authParams.pspName = payoutEasylinkTrx.pspName;

        const rdata = await check_transaction(authParams, reference);

        console.log(rdata)
        if (rdata && rdata.data) {

          if (rdata.data.state !== payoutEasylinkTrx.state) {
            const row = {
              pspName: name,
              transactionId: reference,
              previousCheckedDate: payoutEasylinkTrx.updatedAt,
              previousStatus: payoutEasylinkTrx.state,
              currentStatus: rdata.data.state
            };
            transitionCreate(row);
          }
          await Payouttrx_easylink.findByIdAndUpdate(payoutEasylinkTrx._id, {
            state: rdata.data.state,
            reason: rdata.data.reason
          });
          sendSuccess({
            res,
            data: { message: 'Transaction Successfully Checked' }
          });
        } else {
          sendError({
            res,
            data: { message: rdata.message },
            code: 200,
            message: 'server error'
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

// export const checkCreditEasylink = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const easylinkService = await PayService.findOne({
//       name: { $regex: 'easylink', $options: 'i' },
//       status: true
//     });

//     if (easylinkService) {
//       const {
//         APIKey,
//         SecretKey,
//         DigitUsername,
//         DigitPassword,
//         DigitGrantType,
//         name,
//         Webhook,
//         APIRequestURL
//       } = easylinkService;

//       const rdata = await checkCredit({
//         client_id: APIKey,
//         client_secret: SecretKey,
//         username: DigitUsername,
//         password: DigitPassword,
//         grant_type: DigitGrantType,
//         pspName: name,
//         webhook: Webhook,
//         api_basic_url: APIRequestURL,
//       });

//       if (rdata && rdata.data) {

//         sendSuccess({
//           res,
//           data: { credit: rdata.data, message: 'Credit Checked Successfully' }
//         });
//       } else {
//         sendError({ res });
//       }
//     } else {
//       sendError({
//         res,
//         data: { message: 'No Easylink Payout Service' },
//         code: 400,
//         message: 'server error'
//       });
//     }
//   }
// );
