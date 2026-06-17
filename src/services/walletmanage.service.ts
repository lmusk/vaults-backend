import { Wallet, IWallet, Checkout, ICheckout } from '../models';
import { CheckoutSearchProps, PagenationProps, Pagination } from 'index';


export const create = async (
  wallet: Partial<IWallet>
): Promise<IWallet | false> => {

  return await Wallet.create(wallet);
};

export const update = async ( {transaction_id, status} : {transaction_id: string, status: string}): Promise<ICheckout | false> => {

  return await Checkout.findOneAndUpdate({checkout_id: transaction_id}, {status:status});
};

export const get = async (customer_id: string): Promise<IWallet[]> => {
  return await Wallet.find({customer_id : customer_id});

};

export const getAll = async (): Promise<{ walletId: string; value: string }[]> => {
  return await Wallet.aggregate([
    {
      $project: {
        walletId: '$wallet_id',
        value: '$_id'
      }
    }
  ]);
};

export const getAllByPagination = async (params: PagenationProps) => {

  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;

  const results = await Checkout.aggregate([
    {
      $lookup: {
        from: 'wallets', // The name of the Wallet collection in the database
        localField: 'wallet_id',
        foreignField: 'wallet_id',
        as: 'walletDetails'
      }
    },
    {
      $unwind: '$walletDetails' // Deconstruct the array from the lookup
    },
    {
      $addFields: {
        customer_id: '$walletDetails.customer_id'
      }
    },
    {
      $lookup: {
        from: 'players', // The name of the Customer collection in the database
        localField: 'customer_id',
        foreignField: 'finmo_id',
        as: 'playerDetails'
      }
    },
    {
      $unwind: '$playerDetails' // Deconstruct the array from the lookup
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);

  // Get the total count of documents
  const totalCount = await Checkout.countDocuments({});
  const totalPages = totalCount / limit;

  // Return the paginated result and total count
  return {
    data: results,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const getBySearch = async (param: CheckoutSearchProps) => {
  const {params, pagination} = param
  const page = pagination.page || 1;
  const limit = pagination.pageSize || 10;
  const skip = (page - 1) * limit;

  const match: any = {};
  
  if (params.username) {
    // Use regex for case-insensitive partial matching similar to SQL LIKE
    match['playerDetails.username'] = { $regex: params.username, $options: 'i' };
  }
  if (params.amount) match['amount'] = params.amount;
  if (params.status) match['status'] = params.status;
  if (params.currency) match['currency'] = params.currency;
  if (params.createdAt) {
    const startDate = new Date(params.createdAt);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
    match['createdAt'] = { $gte: startDate, $lt: endDate };
  }

  const results = await Checkout.aggregate([
    {
      $lookup: {
        from: 'wallets', // The name of the Wallet collection in the database
        localField: 'wallet_id',
        foreignField: 'wallet_id',
        as: 'walletDetails'
      }
    },
    {
      $unwind: '$walletDetails' // Deconstruct the array from the lookup
    },
    {
      $addFields: {
        customer_id: '$walletDetails.customer_id'
      }
    },
    {
      $lookup: {
        from: 'players', // The name of the Customer collection in the database
        localField: 'customer_id',
        foreignField: 'finmo_id',
        as: 'playerDetails'
      }
    },
    {
      $unwind: '$playerDetails' // Deconstruct the array from the lookup
    },
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);

  // Get the total count of documents
   const totalCount = await Checkout.countDocuments({});
  const totalPages = totalCount / limit;

  // Return the paginated result and total count
  return {
    data: results,
    totalCount,
    page,
    limit,
    totalPages
  };
};