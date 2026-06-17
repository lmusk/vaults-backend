// import { isSuperAdmin } from '../utils/library';
// import { PagenationProps } from 'index';

// import { IUser, Payouttrx_ICE, PayService } from '../models';
// import { create_csv_file, create_pdf_file } from '../utils/csvexport';
// import { fundtransferstatus_ICE, getbalance_ICE } from '../utils/ice';
// import { transitionCreate } from './transition.service';

// const makingDateQuery = (
//   keyName: string,
//   startDate: string,
//   endDate: string
// ) => {
//   if (!startDate) return null;
//   const fromDate = new Date(startDate);
//   fromDate.setUTCHours(0, 0, 0, 0);
//   // Set up the date range for the entire day in UTC
//   let toDate;
//   if (endDate) {
//     toDate = new Date(endDate);
//   } else {
//     toDate = new Date(fromDate);
//   }
//   toDate.setUTCDate(toDate.getUTCDate() + 1);
//   toDate.setUTCHours(0, 0, 0, 0);

//   return {
//     [keyName]: {
//       $gte: fromDate,
//       $lt: toDate
//     }
//   };
// };

// export const getByPaginate = async (
//   params: PagenationProps,
//   user: IUser,
//   query?: any
// ) => {
//   const page = params.page ?? 0;
//   const limit = params.pageSize || 10;
//   const skip = page * limit;
//   let match: any = {};
//   if (!isSuperAdmin(user.permissionId._id)) return false;

//   if (query) {
//     Object.keys(query).map((key: any) => {
//       if (query[key] && key.indexOf('At') === -1 && key.indexOf('Date') === -1)
//         match[key] = new RegExp(query[key] as string, 'i');
//     });
//     const checkedAt =
//       makingDateQuery(
//         'checkedAt',
//         query?.checkedAt.start,
//         query?.checkedAt.end
//       ) ?? {};
//     const remittanceDateTime =
//       makingDateQuery(
//         'remittanceDateTime',
//         query?.remittanceDateTime.start,
//         query?.remittanceDateTime.end
//       ) ?? {};
//     const createdAt =
//       makingDateQuery(
//         'createdAt',
//         query?.createdAt.start,
//         query?.createdAt.end
//       ) ?? {};
//     match = { ...match, ...checkedAt, ...remittanceDateTime, ...createdAt };
//   }
//   const users = await Payouttrx_ICE.aggregate([
//     {
//       $match: match
//     },
//     {
//       $skip: skip // Skip the documents for pagination
//     },
//     {
//       $limit: limit // Limit the number of documents for pagination
//     },
//     {
//       $lookup: {
//         from: 'currencylists', // The collection you're joining (currencylist)
//         localField: 'currency', // The field in Payouttrx_ICE that holds the reference (currency)
//         foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
//         as: 'currencyM' // The field name to store the joined data
//       }
//     }
//   ]);
//   const totalCount = await Payouttrx_ICE.countDocuments();
//   const totalPages = totalCount / limit;
//   // Return the paginated result and total count
//   return {
//     data: users,
//     totalCount,
//     page,
//     limit,
//     totalPages
//   };
// };

// export const create = async (params: any): Promise<any | false> => {
//   try {
//     Payouttrx_ICE.create(params);
//     return true;
//   } catch (err) {
//     console.error(err);
//     return false;
//   }
// };
// export const edit = async (params: any): Promise<any | false> => {
//   try {
//     await Payouttrx_ICE.findByIdAndUpdate(params._id, params);
//     return true;
//   } catch (err) {
//     console.error(err);
//     return false;
//   }
// };
// export const del = async (_id: string): Promise<any | false> => {
//   try {
//     await Payouttrx_ICE.deleteOne({ _id });
//     return true;
//   } catch (err) {
//     console.error(err);
//     return false;
//   }
// };

// export const getMerchant = async () => {
//   return await PayService.find({ MerchantID: { $ne: '' } }, 'MerchantID');
// };

// export const getPSPnames_s = async () => {
//   return await PayService.find(
//     { name: { $regex: 'pay5', $options: 'i' }, currencyType: { $ne: '' } },
//     'name currencyType'
//   );
// };

// export const getPSPnamesDigit9_s = async () => {
//   return await PayService.find(
//     { name: { $regex: 'digit9', $options: 'i' }, currencyType: { $ne: '' } },
//     'name currencyType'
//   );
// };

// export const checkBalance_s = async (
//   pspName: string,
//   _id: string,
//   transferType: string
// ): Promise<any | false> => {
//   let returningVal: any = {};

//   const serviceData: any = await PayService.findOne(
//     { name: pspName /* name: 'Vaults-INR' */ },
//     'APIKey SecretKey name'
//   );

//   if (!serviceData) return { status: false, message: 'Invalid PSP Name' };

//   let data = await getbalance_ICE(
//     serviceData.APIKey,
//     serviceData.SecretKey,
//     serviceData.name,
//     transferType
//   );
//   console.log('\n\n-----------Balance responding data-----------\n', data);
//   let savingData: any = {};
//   if (
//     data?.statusCode === 200 ||
//     data?.statusCode === 304 ||
//     data?.statusCode === 306
//   ) {
//     savingData.balance = data.message;
//     if (data?.statusCode === 200) savingData.amountTransferred = data.amount;
//   } else {
//     console.error(
//       '\n\n----Error Occurred while communicating with ICEPE service.-------\n',
//       data
//     );
//     return {
//       status: false,
//       message: 'Error Occurred while communicating with ICEPE service.'
//     };
//   }
//   await Payouttrx_ICE.findOneAndUpdate({ _id }, savingData);
//   return {
//     status: true
//   };
// };

// export const checkStatus_s = async (
//   MerchantRfNum: string,
//   pspName: string,
//   callbackTxnId: string,
//   previousData: any
// ): Promise<any | false> => {
//   let returnData: any = { isSuccess: false };
//   const { SecretKey, APIKey, name }: any = await PayService.findOne(
//     { name: pspName },
//     'SecretKey APIKey name'
//   );

//   let data = await fundtransferstatus_ICE({
//     merchant_reference_number: MerchantRfNum,
//     SecretKey,
//     APIKey,
//     callbackTxnId,
//     pspName: name
//   });

//   let params: any = {
//     checkedAt: Date.now()
//   };
//   console.log('checking status responding data.', data, '\n\n');

//   if (data.status) {
//     returnData.isSuccess = true;
//     await Payouttrx_ICE.updateOne(
//       { merchantClientID: MerchantRfNum },
//       { ...params, status: data.status }
//     );
//   } else {
//     // isSuccess = false;
//     returnData.isSuccess = false;
//     returnData.message = data.message;
//     params.status = 'FAILED';
//     params.error =
//       data.error?.message ??
//       data.message ??
//       'Unknown Error Occurred While Communicating With ICEPE service.';
//     return {
//       isSuccess: false,
//       message: params.error
//     };
//   }
//   if (params.status !== previousData.status) {
//     const row = {
//       pspName: name,
//       transactionId: previousData.transactionId,
//       previousCheckedDate: previousData.statusCheckedAt,
//       previousStatus: previousData.status,
//       currentStatus: params.status
//     };
//     transitionCreate(row);
//   }
//   return returnData;
// };