import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { IUser, Payouttrx_RemitPro, Payouttrx_RemitPro_Recipient, Payouttrx_RemitPro_Sender, PayService } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { fundtransferstatus, getbalance } from '../utils/payment';

const makingDateQuery = (
  keyName: string,
  startDate: string,
  endDate: string
) => {
  if (!startDate) return null;
  const fromDate = new Date(startDate);
  fromDate.setUTCHours(0, 0, 0, 0);
  // Set up the date range for the entire day in UTC
  let toDate;
  if (endDate) {
    toDate = new Date(endDate);
  } else {
    toDate = new Date(fromDate);
  }
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  return {
    [keyName]: {
      $gte: fromDate,
      $lt: toDate
    }
  };
};

export const getAllsenders = async () => {
  return await Payouttrx_RemitPro_Sender.find()
}

export const getAllrecipients = async () => {
  return await Payouttrx_RemitPro_Recipient.find()
}

export const getByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: any
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) return false;

  if (query) {
    Object.keys(query).map((key: any) => {
      if (query[key] && key.indexOf('At') === -1 && key.indexOf('Date') === -1)
        match[key] = new RegExp(query[key] as string, 'i');
    });
    const checkedAt =
      makingDateQuery(
        'checkedAt',
        query?.checkedAt.start,
        query?.checkedAt.end
      ) ?? {};
    const remittanceDateTime =
      makingDateQuery(
        'remittanceDateTime',
        query?.remittanceDateTime.start,
        query?.remittanceDateTime.end
      ) ?? {};
    const createdAt =
      makingDateQuery(
        'createdAt',
        query?.createdAt.start,
        query?.createdAt.end
      ) ?? {};
    match = { ...match, ...checkedAt, ...remittanceDateTime, ...createdAt };
  }

  const users = await Payouttrx_RemitPro.aggregate([
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    },
    {
      $lookup: {
        from: 'payouttrx_remitpro_senders', // The collection you're joining (currencylist)
        localField: 'remittanceSenderId', // The field in PayouttrxDigit9 that holds the reference (currency)
        foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
        as: 'remittanceSenderId' // The field name to store the joined data
      }
    },
    {
      $lookup: {
        from: 'payouttrx_remitpro_recipients', // The collection you're joining (currencylist)
        localField: 'remittanceRecipientId', // The field in PayouttrxDigit9 that holds the reference (currency)
        foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
        as: 'remittanceRecipientId' // The field name to store the joined data
      }
    }
  ]);
  const totalCount = await Payouttrx_RemitPro.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: users,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const getSendersByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: any
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) return false;

  if (query) {
    Object.keys(query).map((key: any) => {
      if (query[key] && key.indexOf('At') === -1 && key.indexOf('Date') === -1)
        match[key] = new RegExp(query[key] as string, 'i');
    });
    const checkedAt =
      makingDateQuery(
        'checkedAt',
        query?.checkedAt.start,
        query?.checkedAt.end
      ) ?? {};
    const remittanceDateTime =
      makingDateQuery(
        'remittanceDateTime',
        query?.remittanceDateTime.start,
        query?.remittanceDateTime.end
      ) ?? {};
    const createdAt =
      makingDateQuery(
        'createdAt',
        query?.createdAt.start,
        query?.createdAt.end
      ) ?? {};
    match = { ...match, ...checkedAt, ...remittanceDateTime, ...createdAt };
  }

  const users = await Payouttrx_RemitPro_Sender.aggregate([
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    },
    {
      $lookup: {
        from: 'currencylist', // The collection you're joining (currencylist)
        localField: 'currency', // The field in PayouttrxDigit9 that holds the reference (currency)
        foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
        as: 'currency' // The field name to store the joined data
      }
    }
  ]);
  const totalCount = await Payouttrx_RemitPro_Sender.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: users,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const getRecipientsByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: any
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) return false;

  if (query) {
    Object.keys(query).map((key: any) => {
      if (query[key] && key.indexOf('At') === -1 && key.indexOf('Date') === -1)
        match[key] = new RegExp(query[key] as string, 'i');
    });
    const checkedAt =
      makingDateQuery(
        'checkedAt',
        query?.checkedAt.start,
        query?.checkedAt.end
      ) ?? {};
    const remittanceDateTime =
      makingDateQuery(
        'remittanceDateTime',
        query?.remittanceDateTime.start,
        query?.remittanceDateTime.end
      ) ?? {};
    const createdAt =
      makingDateQuery(
        'createdAt',
        query?.createdAt.start,
        query?.createdAt.end
      ) ?? {};
    match = { ...match, ...checkedAt, ...remittanceDateTime, ...createdAt };
  }

  const users = await Payouttrx_RemitPro_Recipient.aggregate([
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    },
    {
      $lookup: {
        from: 'currencylist', // The collection you're joining (currencylist)
        localField: 'currency', // The field in PayouttrxDigit9 that holds the reference (currency)
        foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
        as: 'currency' // The field name to store the joined data
      }
    }
  ]);
  const totalCount = await Payouttrx_RemitPro_Recipient.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: users,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const create = async (params: any): Promise<any | false> => {
  try {
    Payouttrx_RemitPro.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const createSender = async (params: any): Promise<any | false> => {
  try {
    Payouttrx_RemitPro_Sender.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const createRecipient = async (params: any): Promise<any | false> => {
  try {
    Payouttrx_RemitPro_Recipient.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const edit = async (params: any): Promise<any | false> => {
  try {
    await Payouttrx_RemitPro_Sender.findByIdAndUpdate(params._id, params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const del = async (_id: string): Promise<any | false> => {
  try {
    await Payouttrx_RemitPro_Sender.deleteOne({ _id });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const getRemitPro_pspNames_s = async () => {
  return await PayService.find(
    { name: { $regex: 'remitpro', $options: 'i' }, currencyType: { $ne: '' } },
    'name integrationType currencyType'
  );
};
