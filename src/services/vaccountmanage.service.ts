import { create_csv_file } from '../utils/csvexport';
import httpStatus from 'http-status';
import { Response } from 'express';
import { sendError } from '../utils';
import {
  VAccount,
  IVAccount,
  Transaction,
  ITransaction,
  IUser,
  ClientUser,
  PayouttrxDigit9,
  Payouttrx_RemitPro,
  Payouttrx
} from '../models';
import { PagenationProps, Pagination } from 'index';
import { create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';
import { Types } from 'mongoose';

interface queryProps {
  customerType: string;
  accountNumber: string;
  name: string;
  bank: string;
  swift: string;
  currency: string;
  bankAddress: string;
  createdAtFrom: Date;
  createdAtTo: Date;
}

export const get = async (
  user_id: string,
  groupType: string
): Promise<IVAccount[]> => {
  return await VAccount.find({ userId: user_id, groupType });
};

export const getAll = async (groupType: string): Promise<IVAccount[]> => {
  return await VAccount.find({ groupType }).populate('currency');
};

export const getDashboard = async (user_id: string): Promise<IVAccount[]> => {
  return await VAccount.find({ userId: user_id });
};

export const getAllDashboard = async (): Promise<IVAccount[]> => {
  return await VAccount.find().populate('currency');
};

export const getTransaction = async ( params: any, user: IUser ) => {

  const query: any = {};

  if (params.dateType != '') {
    const today = new Date();
    let startDate: Date;
    let endDate: Date;

    const getStartOfWeek = (date: Date) => {
      const day = date.getDay(); // Sunday = 0, Monday = 1, ...
      const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
      return new Date(date.setDate(diff));
    };

    switch (params.dateType) {
      case 'today':
        startDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );
        endDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 1
        ); // End of today
        break;

      case 'yesterday':
        startDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() - 1
        );
        endDate = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        ); // Start of today
        break;

      case 'thisweek':
        startDate = getStartOfWeek(new Date(today)); // Start of this week
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7); // End of this week (next Sunday)
        break;

      case 'lastweek':
        const lastWeekStart = getStartOfWeek(new Date(today));
        startDate = new Date(lastWeekStart);
        startDate.setDate(startDate.getDate() - 7); // Start of last week
        endDate = new Date(lastWeekStart); // End of last week (this week's start)
        break;
      case 'thismonth':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1); // Start of this month
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 1); // Start of next month (end of this month)
        break;

      case 'lastmonth':
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1);
        startDate = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1); // Start of last month
        endDate = new Date(
          lastMonth.getFullYear(),
          lastMonth.getMonth() + 1,
          0
        ); // End of last month
        break;

      default:
        break;
    }

    // Add the createdAt filter to the query
    if (startDate && endDate) {
      query.createdAt = {
        $gte: startDate,
        $lt: endDate
      };
    }
  }

  // if (params.currency != '' && params.currency != 'all') {
  //   query.currency = params.currency;
  // }

  if (params.status != '' && params.status != 'all') {
    query.status = params.status;
  }

  if (params.integrationType != '' && params.integrationType != 'all') {
    query.integrationType = params.integrationType;
  }

  if (params.PSPType != '' && params.PSPType != 'all') {
    query.pspName = params.PSPType;
  }

  let rdata = []
  if (params.PSPType.indexOf("Digit9") > -1) {
    let query_ = {
      pspName: params.PSPType
    }
    rdata = await PayouttrxDigit9.aggregate([
      {
        $match: query
      },
      {
        $project: {
          createdAt:"$createdAt",
          TransactionId:"$transaction_ref_number",
          status:"$status",
          amount:"$sendingAmount",
        }
      }
    ])
  } else if (params.PSPType.indexOf("INRPay-INR-To-INR") > -1 || params.PSPType.indexOf("ICEPe") > -1) {
    let query_ = {
      pspName: params.PSPType
    }
    rdata = await Payouttrx.aggregate([
      {
        $match: query
      },
      {
        $project: {
          createdAt:"$createdAt",
          TransactionId:"$merchantRefNumber",
          status:"$status",
          amount:"$sendingAmount",
        }
      }
    ])
  } else if(params.PSPType.indexOf("Remitpro-IDR-to-USD") > -1) {
    let query_ = {
      pspName: params.PSPType
    }
    rdata = await Payouttrx_RemitPro.aggregate([
      {
        $match: query
      },
      {
        $project: {
          createdAt:"$createdAt",
          TransactionId:"$trxId",
          status:"$status",
          amount:"$amount",
        }
      }
    ])

  }
  return rdata
  // PayouttrxDigit9
  // Payouttrx
  // Payouttrx_RemitPro


  // PAY5-INR-To-INR
  // Digit9-USD-To-AED
  // Digit9-AED-To-USD
  // Digit9-AED-To-AED
  // testing psp name
  // ICEPe
  // return await Transaction.find(query).populate(['fromAccount', 'toAccount']);

};

export const getAllTransaction = async (
  user: IUser
): Promise<ITransaction[]> => {
  if (!isSuperAdmin(user.permissionId._id)) {
    return await Transaction.find({
      // $or: [{ fromAccount: user.bankAccount }, { toAccount: user.bankAccount }]
    }).populate(['fromAccount', 'toAccount']);
  } else {
    return await Transaction.find().populate(['fromAccount', 'toAccount']);
  }
};

export const getVAccountByPaginate = async (
  params: PagenationProps,
  user: any,
  query?: queryProps
) => {
  let filter: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    // let _ids = []
    // let d = await ClientUser.find({user_id: user._id}).populate("iban_acc_num");
    // _ids = d.map(d => d.iban_acc_num._id);
    // filter = { _id: {$in: _ids} };
  }
  if (query) {
    Object.keys(query).map((key: keyof queryProps) => {
      if (query[key] && key !== 'currency')
        filter[key] = new RegExp(query[key] as string, 'i');
      else if (query[key] && key == 'currency') filter[key] = new Types.ObjectId(query[key]);
    });
    if (query.createdAtFrom) {
      delete filter.createdAtFrom;
      delete filter.createdAtTo;

      // Convert the query date to a Date object in UTC
      const fromDate = new Date(query.createdAtFrom);
      fromDate.setUTCHours(0, 0, 0, 0);

      // Set up the date range for the entire day in UTC
      let toDate;
      if (query.createdAtTo) {
        toDate = new Date(query.createdAtTo);
      } else {
        toDate = new Date(fromDate);
      }
      toDate.setUTCDate(toDate.getUTCDate() + 1);
      toDate.setUTCHours(0, 0, 0, 0);

      filter.createdAt = {
        $gte: fromDate,
        $lt: toDate
      };
    }
  }

  const rdata = await VAccount.aggregate([
    {
      $match:filter
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'accountNumber',
        foreignField: 'accountNumber',
        as: 'vaults-va'
      }
    },
    {
      $sort: {
        createdAt: -1
      }
    },
    {
      $skip: params.page * params.pageSize
    },
    {
      $limit: params.pageSize
    },
  ])
  const totalCount = await VAccount.countDocuments(filter);
  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  }
  // return await VAccount.paginate(filter, {
  //   page: params.page,
  //   limit: params.pageSize,
  //   sortBy: 'createdAt:asc',
  //   populate: 'currency'
  // });
  
};

export const createVAccount = async (
  params: IVAccount,
  res: Response
): Promise<IVAccount | false> => {
  if (await VAccount.isNameTaken(params.name)) {
    sendError({
      res,
      message: 'Account Holder Name is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  if (await VAccount.isAccountNumberTaken(params.accountNumber)) {
    sendError({
      res,
      message: 'Account Number is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  return await VAccount.create(params);
};

export const updateVAccount = (
  param: Partial<IVAccount>
): Promise<IVAccount> => {
  return VAccount.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteVAccount = async (id: string) => {
  return await VAccount.findByIdAndDelete(id);
};

export const exportVAccount = async (flag: string, user: any) => {
  let statement;
  if (user.permissionId.title == 'superadmin') {
    statement = await VAccount.find();
  } else {
    statement = await VAccount.find({ userId: user._id });
  }
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `VAccount_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >Account Number</th>';
      table += '<th >Account Holder Name</th>';
      table += '<th >Bank Name</th>';
      table += '<th >Swift Code</th>';
      table += '<th >Bank Address</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.accountNumber + '</td>';
        table += '<td>' + row.name + '</td>';
        // table += '<td>' + row.bank + '</td>';
        // table += '<td>' + row.swift + '</td>';
        // table += '<td>' + row.bankAddress + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          accountNumber: 'Account Number',
          name: 'Account Holder Name',
          bank: 'Bank Name',
          swift: 'Swift Code',
          bankAddress: 'Bank Address'
        }
      ];
      for (let i in statement) {
        rows.push({
          accountNumber: statement[i].accountNumber,
          name: statement[i].name,
          // bank: statement[i].bank,
          // swift: statement[i].swift,
          // bankAddress: statement[i].bankAddress
        });
      }
      filename = `VAccount_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
