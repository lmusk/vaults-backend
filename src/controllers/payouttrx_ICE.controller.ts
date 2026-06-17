// import catchAsync from '../utils/catchasync';
// import { Request, Response } from '../types';
// import {
//   create,
//   del,
//   edit,
//   getByPaginate,
//   getMerchant,
//   getPSPnames_s,
//   checkStatus_s,
//   checkBalance_s
// } from '../services/payouttrx.service';
// import { sendError, sendSuccess } from '../utils';
// import httpStatus from 'http-status';
// import { getAccessIpAddress, getRandomDigit } from '../utils/library';
// import { fundtransfer_ICE } from '../utils/ice';
// import { PayService } from '../models';

// type APIbodyType = {
//   currency: string;
//   pspName?: string;
//   pspTransferType?: string;
//   merchant_reference_number?: string;
//   amount?: Number;
//   transfer_type?: string;
//   bank_name?: string;
//   account_name?: string;
//   ifsc_code?: string;
//   account_number?: string;
//   merchantClientID?: string;
//   emailAddress: string;
//   mobileNumber: string;
//   bankAccountHolderName?: string;
//   toUpi?: string;
// };

// export const getService_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const data = await getByPaginate(
//       req.body.pagenation,
//       req.user,
//       req.body.query
//     );
//     if (!data) sendError({ res });
//     sendSuccess({ res, data });
//   }
// );

// export const payout_transfer_merchant_ICE = async (
//   {
//     currency,
//     pspName,
//     merchant_reference_number,
//     amount,
//     transfer_type,
//     bank_name,
//     account_name,
//     ifsc_code,
//     account_number,
//     emailAddress,
//     mobileNumber,
//     toUpi
//   }: APIbodyType,
//   originalUrl: string
// ) => {
//   if (currency === 'INR') {
//     if (
//       !merchant_reference_number ||
//       !transfer_type ||
//       !bank_name ||
//       !account_name ||
//       (!ifsc_code && !account_number)
//     ) {
//       return {
//         status: false,
//         message: 'Invalid Parameter'
//       };
//     }

//     const merchantdata = await PayService.findOne({
//       name: pspName
//     });
//     if (merchantdata) {
//       const { APIKey, SecretKey, name, Webhook } = merchantdata;
//       let rdata: any = await fundtransfer_ICE(
//         {
//           merchant_reference_number: merchant_reference_number,
//           amount: Number(amount).toFixed(2),
//           transfer_type,
//           bank_name,
//           account_name,
//           ifsc_code,
//           account_number,
//           emailAddress: emailAddress,
//           mobileNumber: mobileNumber,
//           toUpi: toUpi
//         },
//         { APIKey, SecretKey, pspName: name, Webhook }
//       );
//       if (rdata && rdata.status) {
//         return {
//           status: true,
//           message: rdata?.message,
//           status_str: rdata.status,
//           bankReferenceNumber: rdata.referenceId,
//           // statusCode: rdata.statusCode,
//           txnId: rdata.txnId
//         };
//       } else {
//         return {
//           status: false,
//           status_str: 'failed',
//           message: rdata.message
//         };
//       }
//     } else {
//       return {
//         status: false,
//         message: 'Invalid MerchantId'
//       };
//     }
//   } else {
//     return {
//       status: false,
//       message: 'Invalid Currency Type(ICEPE service supports only INR.)'
//     };
//   }
// };

// export const addService_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     let merchantRefNumber = getRandomDigit().toString();
//     const {
//       bankIFSCCode,
//       bankAccountNumber,
//       transferType,
//       amountTransferred,
//       bankBankName,
//       bankAccountHolderName,
//       // currency,
//       pspName,
//       pspTransferType
//       // emailAddress,
//       // mobileNumber
//     }: any = req.body;

//     const toUpi = ``;

//     const payoutres = await payout_transfer_merchant_ICE(
//       {
//         currency: 'INR',
//         pspName,
//         pspTransferType,
//         merchant_reference_number: merchantRefNumber,
//         amount: amountTransferred,
//         transfer_type: transferType,
//         bank_name: bankBankName,
//         account_name: bankAccountHolderName,
//         ifsc_code: bankIFSCCode,
//         account_number: bankAccountNumber,
//         emailAddress: 'user@example.com',
//         mobileNumber: '1111111111',
//         toUpi: toUpi
//       },
//       req.originalUrl
//     );
//     if (payoutres.status) {
//       req.body.bankRefNumber = payoutres.bankReferenceNumber;
//       // req.body.callbackTxnId = payoutres.txnId;
//       req.body.transactionID = payoutres.txnId;
//       req.body.merchantRefNumber = merchantRefNumber;
//       req.body.status = payoutres.status_str === 'pending' ? 'PROCESSING' : 'SUCCESS';
//       req.body.request_ip = getAccessIpAddress(req);
//       req.body.type = 'Single-Payout';
//       req.body.toUpi = toUpi;
//       const sh = await create(req.body);
//       if (sh) {
//         sendSuccess({ res, data: { message: 'success' } });
//       } else {
//         sendError({ res });
//       }
//     } else if (payoutres.status_str === 'failed') {
//       req.body.status = 'FAILED';
//       req.body.request_ip = getAccessIpAddress(req);
//       req.body.type = 'Single-Payout';
//       req.body.toUpi = toUpi;
//       const sh = await create(req.body);
//       sendError({
//         res,
//         data: { message: payoutres.message },
//         code: 200,
//         message: payoutres.message ?? 'Error'
//       });
//     } else {
//       sendError({
//         res,
//         data: { message: payoutres.message },
//         code: 500,
//         message: payoutres.message ?? 'Error'
//       });
//     }
//   }
// );
// export const editService_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const sh = await edit(req.body);
//     if (sh) {
//       sendSuccess({ res, data: { message: 'success' } });
//     } else {
//       sendError({ res });
//     }
//   }
// );
// export const delService_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const sh = await del(req.body._id);
//     if (sh) {
//       sendSuccess({ res, data: { message: 'success' } });
//     } else {
//       sendError({ res });
//     }
//   }
// );

// export const getPSPnames_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const data = await getPSPnames_s();
//     if (!data) sendError({ res });
//     sendSuccess({ res, data });
//   }
// );

// export const checkBalance_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {

//     const { data } = req.body;
//     if (!data) return sendError({ res });
//     const { pspName, _id, transferType } = data;
//     const dh = await checkBalance_s(
//       pspName as string,
//       _id,
//       transferType as string
//     );
//     if (!dh.status) {
//       sendError({
//         res,
//         code: httpStatus.INTERNAL_SERVER_ERROR,
//         message: dh.message
//       });
//     } else {
//       sendSuccess({ res, message: 'Successfully deleted.', data: dh });
//     }
//   }
// );

// export const checkStatus_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const { merchantRfNum, pspName, additionalData, callbackTxnId } = req.body;
//     const dh = await checkStatus_s(
//       merchantRfNum,
//       pspName,
//       callbackTxnId,
//       additionalData
//     );
//     if (!dh.isSuccess) {
//       sendError({
//         res,
//         message: `Transaction Failed\n(${dh.message})`
//       });
//     } else {
//       sendSuccess({ res, message: 'Successfully checked.', data: dh });
//     }
//   }
// );

// export const merchantService_ICE = catchAsync(
//   async (req: Request, res: Response): Promise<void> => {
//     const dh = await getMerchant();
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
