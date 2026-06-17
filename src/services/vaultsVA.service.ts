import { create_csv_file } from '../utils/csvexport';
import httpStatus from 'http-status';
import { Response } from 'express';
import { sendError } from '../utils';
import {
  VaultsVA,
  IVAccount,
  Transaction,
  ITransaction,
  IUser,
  AccountstatementMaster,
  VaultsVaWallet,
} from '../models';
import { PagenationProps } from 'index';
import { create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin, objectId } from '../utils/library';
import { Types } from 'mongoose';

interface queryProps {
  customerType: string;
  orgid: string;
  accountNumber: string;
  name: string;
  bank: string;
  swift: string;
  currency: string;
  bankAddress: string;
  createdAtFrom: Date;
  createdAtTo: Date;
  VATYPE: string
}

export const get_va = async (
  user_id: string,
  groupType: string
): Promise<IVAccount[]> => {
  return await VaultsVA.find({ userId: user_id, groupType });
};

export const getAll_va = async (groupType: string): Promise<IVAccount[]> => {
  return await VaultsVA.find({ groupType }).populate('currency');
};

export const getDashboard_va = async (
  user_id: string
): Promise<IVAccount[]> => {
  return await VaultsVA.find({ userId: user_id });
};

export const getAllDashboard_va = async (): Promise<IVAccount[]> => {
  return await VaultsVA.find().populate('currency');
};

export const getTransaction_va = async (
  params: any,
  user: IUser
): Promise<ITransaction[]> => {
  const query: any = {};

  if (params.vaccount_id != '') {
    query.$or = [
      { fromAccount: params.vaccount_id },
      { toAccount: params.vaccount_id }
    ];
  }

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

  if (params.currency != '' && params.currency != 'all') {
    query.currency = params.currency;
  }
  if (params.status != '' && params.status != 'all') {
    query.status = params.status;
  }
  if (!isSuperAdmin(user.permissionId._id)) {
    // query.$or = [
    //   { fromAccount: user.bankAccount },
    //   { toAccount: user.bankAccount }
    // ];
  }
  return await Transaction.find(query).populate(['fromAccount', 'toAccount']);
};

export const getAllTransaction_va = async (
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

export const getVAByPaginate = async (
  params: PagenationProps,
  user: any,
  query?: queryProps
) => {
  let filter: any = {
    name: new RegExp(query.name, 'i'),
    VATYPE: new RegExp(query.VATYPE, 'i'),
    accountNumber: new RegExp(query.accountNumber, 'i'),
  };
  let sort: any = {
    createdAt: -1
  };
  if (params.sort && params.sort.field) {
    if (params.sort.sort == 'asc') {
      sort = {
        [params.sort.field]: 1
      };
    } else {
      sort = {
        [params.sort.field]: -1
      };
    }
  }

  if (!isSuperAdmin(user.permissionId._id)) {
    // let _ids = [];
    // let d = await ClientUser.find({ user_id: user._id }).populate(
    //   'vir_acc_num'
    // );
    // _ids = d.map((d) => d.vir_acc_num._id);

    // let accounts: any = [];
    // let culist:any = await ClientUser.find({ user_id: user._id }).populate(
    //   'vir_acc_num'
    // );
    // for (let i in culist) {
    //   if (culist[i].vir_acc_num && culist[i].vir_acc_num._id) {
    //     accounts.push(culist[i].vir_acc_num._id)
    //   }
    // }
    // filter = { ...filter,$or: [{ _id: { $in: accounts } }, { org_userid: objectId(user._id) }], status: true };
    filter = { ...filter, $or: [{ org_userid: objectId(user._id) }, { [`orgusers.${user._id}`]: true }], status: true };
  } else {
  }

  if (query) {
    // Object.keys(query).map((key: keyof queryProps) => {
    //   if (query[key] && key !== 'currency')
    //     filter[key] = new RegExp(query[key] as string, 'i');
    //   else if (query[key] && key == 'currency')
    //     filter[key] = objectId(query[key]);
    // });
    // if (query.createdAtFrom) {
    // delete filter.createdAtFrom;
    // delete filter.createdAtTo;

    // // Convert the query date to a Date object in UTC
    // const fromDate = new Date(query.createdAtFrom);
    // fromDate.setUTCHours(0, 0, 0, 0);

    // // Set up the date range for the entire day in UTC
    // let toDate;
    // if (query.createdAtTo) {
    //   toDate = new Date(query.createdAtTo);
    // } else {
    //   toDate = new Date(fromDate);
    // }
    // toDate.setUTCDate(toDate.getUTCDate() + 1);
    // toDate.setUTCHours(0, 0, 0, 0);

    // filter.createdAt = {
    //   $gte: fromDate,
    //   $lt: toDate
    // };
    // }

    if (query.orgid) {
      filter.org_userid = new Types.ObjectId(query.orgid);
    }
    if (query.currency) {
      filter.currency = new Types.ObjectId(query.currency);
    }
  }
  const rdata = await VaultsVA.aggregate([
    {
      $match: filter
    },
    {
      $lookup: {
        from: 'currencylists',
        localField: 'currency',
        foreignField: '_id',
        as: 'currency'
      }
    },
    {
      $unwind: '$currency'
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallets'
      }
    },
    {
      $unwind: {
        path: '$wallets',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'bank_providers',
        localField: 'bankpd_id',
        foreignField: '_id',
        as: 'bankpd_id'
      }
    },
    {
      $unwind: {
        path: '$bankpd_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$wallet',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_userid',
        foreignField: '_id',
        as: 'org_userid'
      }
    },
    {
      $unwind: {
        path: '$org_userid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_customerid',
        foreignField: '_id',
        as: 'org_customerid'
      }
    },
    {
      $unwind: {
        path: '$org_customerid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $group: {
        _id: '$_id',
        AccountBalanceReconciliationStatus: {
          $first: '$AccountBalanceReconciliationStatus'
        },
        bank: { $first: '$bankpd_id.bank_name' },
        correspondent_bank: { $first: '$bankpd_id.correspondent_bank' },
        branch: { $first: '$bankpd_id.branch' },
        correspondent_swift: { $first: '$bankpd_id.correspondent_swift' },
        bankAddress: { $first: '$bankpd_id.bank_address' },
        bankpdname: { $first: '$bankpd_id.bank_name' },
        // bankpdcountry: { $first: '$bankpd_id.country_code' },
        swift: { $first: '$bankpd_id.swift_code' },
        bankpd_id: { $first: '$bankpd_id._id' },
        accountNumber: { $first: '$accountNumber' },
        VATYPE: { $first: '$VATYPE' },
        status: { $first: '$status' },
        remittance_code: { $first: '$remittance_code' },
        mobilenumber: { $first: '$mobilenumber' },
        country_code: { $first: '$country_code' },
        remittance_secretkey: { $first: '$remittance_secretkey' },
        remittance_apikey: { $first: '$remittance_apikey' },
        createdAt: { $first: '$createdAt' },
        customerType: { $first: '$customerType' },
        groupType: { $first: '$groupType' },
        currency: { $first: '$currency.currency' },
        priority: { $first: '$priority' },
        name: { $first: '$name' },
        bankBalance: { $first: '$balance' },
        id: { $first: '$_id' },
        org_userid: { $first: '$org_userid._id' },
        orgemail: { $first: '$org_userid.email' },
        orgid: { $first: '$org_userid.id' },
        orgname: { $first: '$org_userid.username' },
        org_customerid: { $first: '$org_customerid._id' },
        orgcustomeremail: { $first: '$org_customerid.email' },
        orgusers: { $first: '$orgusers' },
        currency_id: { $first: '$currency._id' },
        firstname: { $first: '$firstname' },
        lastname: { $first: '$lastname' },
        middlename: { $first: '$middlename' },
        gender: { $first: '$gender' },
        dateofbirth: { $first: '$dateofbirth' },
        isBusiness: { $first: '$isBusiness' },
        balance: { $first: '$wallet.balance' },
        updated_balance: { $first: '$wallet.updated_balance' },
        last_balance: { $first: '$wallet.last_balance' },
        vaBalance: { $first: '$wallet.balance' },
      }
    },
    {
      $project: {
        _id: 1,
        id: 1,
        VATYPE: 1,
        accountNumber: 1,
        orgemail: 1,
        bankpdname: 1,
        bankpdcountry: 1,
        org_userid: 1,
        org_customerid: 1,
        orgcustomeremail: 1,
        orgusers: 1,
        bankpd_id: 1,
        currency_id: 1,
        name: 1,
        currency: 1,
        totalCredit: 1,
        totalDebit: 1,
        priority: 1,
        swift: 1,
        bank: 1,
        bankAddress: 1,
        createdAt: 1,
        bankBalance: 1,
        AccountBalanceReconciliationStatus: 1,
        status: 1,
        remittance_apikey: 1,
        remittance_secretkey: 1,
        country_code: 1,
        mobilenumber: 1,
        remittance_code: 1,
        customerType: 1,
        groupType: 1,
        firstname: 1,
        lastname: 1,
        middlename: 1,
        gender: 1,
        dateofbirth: 1,
        isBusiness: 1,
        orgid: 1,
        orgname: 1,
        balance: 1,
        updated_balance: 1,
        last_balance: 1,
        correspondent_swift: 1,
        branch: 1,
        correspondent_bank: 1,
        vaBalance: 1
      }
    },
    {
      $sort: sort
    },
    {
      $skip: params.page * params.pageSize
    },
    {
      $limit: params.pageSize
    }
  ]);

  const totalCount = await VaultsVA.countDocuments(filter);

  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  };
};

export const getVAByPaginateReport = async (
  params: PagenationProps,
  user: any,
  query?: queryProps
) => {
  let filter: any = {
    name: new RegExp(query.name, 'i'),
    VATYPE: new RegExp(query.VATYPE, 'i'),
    accountNumber: new RegExp(query.accountNumber, 'i'),
  };
  let sort: any = {
    createdAt: -1
  };

  const rdata = await VaultsVA.aggregate([
    {
      $match: filter
    },
    {
      $lookup: {
        from: 'bank_providers',
        localField: 'bankpd_id',
        foreignField: '_id',
        as: 'bankpd_id'
      }
    },
    {
      $unwind: {
        path: '$bankpd_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$wallet',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'accountstatement_clientledgers',
        localField: '_id',
        foreignField: 'va_accountid',
        as: 'clientledgers'
      }
    },
    {
      $lookup: {
        from: 'accountstatement_masters',
        localField: 'clientledgers.master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_userid',
        foreignField: '_id',
        as: 'org_userid'
      }
    },
    {
      $addFields: {
        clientledgers: {
          $map: {
            input: '$clientledgers',
            as: 'ledger',
            in: {
              $mergeObjects: [
                '$$ledger',
                {
                  master: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: '$master_id',
                          as: 'master',
                          cond: { $eq: ['$$master._id', '$$ledger.master_id'] }
                        }
                      },
                      0 // Extract the matched document  
                    ]
                  }
                }
              ]
            }
          }
        }
      }
    },
    {
      $unwind: {
        path: '$org_userid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_customerid',
        foreignField: '_id',
        as: 'org_customerid'
      }
    },
    {
      $unwind: {
        path: '$org_customerid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      // Add a new field for vaBalance, setting it to wallet.balance if present, or 0 if wallet is empty  
      $addFields: {
        vaBalance: {
          $ifNull: ['$wallet.balance', 0] // Use wallet.balance or default to 0  
        }
      }
    },
    // {
    //   $group: {
    //     _id: '$_id',
    //     bank: { $first: '$bankpd_id.bank_name' },
    //     bankpdname: { $first: '$bankpd_id.bank_name' },
    //     accountNumber: { $first: '$accountNumber' },
    //     VATYPE: { $first: '$VATYPE' },
    //     status: { $first: '$status' },
    //     name: { $first: '$name' },
    //     id: { $first: '$_id' },
    //     orgid: { $first: '$org_userid.id' },
    //     orgname: { $first: '$org_userid.username' },
    //     vaBalance: { $first: '$vaBalance' },
    //   }
    // },
    // {
    //   $project: {
    //     _id: 1,
    //     id: 1,
    //     VATYPE: 1,
    //     accountNumber: 1,
    //     bankpdname: 1,
    //     org_customerid: 1,
    //     orgusers: 1,
    //     name: 1,
    //     status: 1,
    //     orgid: 1,
    //     orgname: 1,
    //     vaBalance: 1
    //   }
    // },
    {
      $sort: { 'vaBalance': -1 }
    },
    {
      $skip: params.page * params.pageSize
    },
    {
      $limit: params.pageSize
    }
  ]);

  const totalCount = await VaultsVA.countDocuments(filter);
  const Q12024 = new Date(2024, 2, 31);   // March 31, 2024  
  const Q22024 = new Date(2024, 5, 30);   // March 31, 2024  
  const Q32024 = new Date(2024, 8, 30);   // March 31, 2024  
  const Q42024 = new Date(2024, 11, 31);   // March 31, 2024  
  const Q12025 = new Date(2025, 2, 31);   // March 31, 2024  
  const Q22025 = new Date(2025, 5, 30);   // March 31, 2024  
  const Q32025 = new Date(2025, 8, 30);   // March 31, 2024  
  const Q42025 = new Date(2025, 11, 31);   // March 31, 2024  
  interface ClientLedger {
    date: any; // Assuming createdAt is stored as a string initially  
    accountBalance: number;
    master: any
  }

  const processDocuments = async (documents: any[]) => {
    for (const document of documents) {
      if (document.clientledgers && document.clientledgers.length > 0) {
        const firstQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q12024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const secondQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q22024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const thirdQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q32024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const fourthQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q42024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const firstQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q12025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const secondQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q22025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const thirdQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q32025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const fourthQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q42025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));

        const lastFirstQuarterBalance2024 = firstQuarterLedgers2024.length > 0 ? firstQuarterLedgers2024[firstQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastSecondQuarterBalance2024 = secondQuarterLedgers2024.length > 0 ? secondQuarterLedgers2024[secondQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastThirdQuarterBalance2024 = thirdQuarterLedgers2024.length > 0 ? thirdQuarterLedgers2024[thirdQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastFourthQuarterBalance2024 = fourthQuarterLedgers2024.length > 0 ? fourthQuarterLedgers2024[fourthQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastFirstQuarterBalance2025 = firstQuarterLedgers2025.length > 0 ? firstQuarterLedgers2025[firstQuarterLedgers2025.length - 1].accountBalance : '0.00';
        const lastSecondQuarterBalance2025 = secondQuarterLedgers2025.length > 0 ? secondQuarterLedgers2025[secondQuarterLedgers2025.length - 1].accountBalance : '0.00';
        const lastThirdQuarterBalance2025 = thirdQuarterLedgers2025.length > 0 ? thirdQuarterLedgers2025[thirdQuarterLedgers2025.length - 1].accountBalance : '0.00';
        const lastFourthQuarterBalance2025 = fourthQuarterLedgers2025.length > 0 ? fourthQuarterLedgers2025[fourthQuarterLedgers2025.length - 1].accountBalance : '0.00';
        document.Q12024 = lastFirstQuarterBalance2024;
        document.Q22024 = lastSecondQuarterBalance2024;
        document.Q32024 = lastThirdQuarterBalance2024;
        document.Q42024 = lastFourthQuarterBalance2024;
        document.Q12025 = lastFirstQuarterBalance2025;
        document.Q22025 = lastSecondQuarterBalance2025;
        document.Q32025 = lastThirdQuarterBalance2025;
        document.Q42025 = lastFourthQuarterBalance2025;
      } else {
        document.Q12024 = 0
        document.Q22024 = 0
        document.Q32024 = 0
        document.Q42024 = 0
        document.Q12025 = 0
        document.Q22025 = 0
        document.Q32025 = 0
        document.Q42025 = 0
      }
    }
  }

  await processDocuments(rdata)

  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  };
};

export const createVA = async (
  params: IVAccount,
  res: Response
) => {
  if (await VaultsVA.isNameTaken(params.name)) {
    sendError({
      res,
      message: 'Account Holder Name is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  if (await VaultsVA.isAccountNumberTaken(params.accountNumber)) {
    sendError({
      res,
      message: 'Account Number is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  return await VaultsVA.create(params);
};

export const updateVA = (param: Partial<IVAccount>): Promise<IVAccount> => {
  return VaultsVA.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteVA = async (id: string) => {
  return await VaultsVA.findByIdAndDelete(id);
};

export const exportVA = async (flag: string, user: any) => {
  let statement;
  // if (user.permissionId.title == 'superadmin') {
  //   statement = await VaultsVA.find();
  // } else {
  //   statement = await VaultsVA.find({ userId: user._id });
  // }

  let filter: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    // filter = { _id: user.bankAccount };
    // let _ids = [];
    // let d = await ClientUser.find({ user_id: user._id }).populate(
    //   'vir_acc_num'
    // );
    // _ids = d.map((d) => d.vir_acc_num._id);
    // filter = { _id: { $in: _ids } };
    filter = { ...filter, $or: [{ org_userid: objectId(user._id) }, { [`orgusers.${user._id}`]: true }], status: true };

  }
  statement = await VaultsVA.aggregate([
    {
      $match: filter
    },
    {
      $lookup: {
        from: 'currencylists',
        localField: 'currency',
        foreignField: '_id',
        as: 'currency'
      }
    },
    {
      $unwind: '$currency'
    },
    {
      $lookup: {
        from: 'bank_providers',
        localField: 'bankpd_id',
        foreignField: '_id',
        as: 'bankpd_id'
      }
    },
    {
      $unwind: {
        path: '$bankpd_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$wallet',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_userid',
        foreignField: '_id',
        as: 'org_userid'
      }
    },
    {
      $unwind: {
        path: '$org_userid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_customerid',
        foreignField: '_id',
        as: 'org_customerid'
      }
    },
    {
      $unwind: {
        path: '$org_customerid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $group: {
        _id: '$_id',
        AccountBalanceReconciliationStatus: {
          $first: '$AccountBalanceReconciliationStatus'
        },
        bank: { $first: '$bankpd_id.bank_name' },
        correspondent_bank: { $first: '$bankpd_id.correspondent_bank' },
        branch: { $first: '$bankpd_id.branch' },
        correspondent_swift: { $first: '$bankpd_id.correspondent_swift' },
        bankAddress: { $first: '$bankpd_id.bank_address' },
        bankpdname: { $first: '$bankpd_id.bank_name' },
        // bankpdcountry: { $first: '$bankpd_id.country_code' },
        swift: { $first: '$bankpd_id.swift_code' },
        bankpd_id: { $first: '$bankpd_id._id' },
        accountNumber: { $first: '$accountNumber' },
        VATYPE: { $first: '$VATYPE' },
        status: { $first: '$status' },
        remittance_code: { $first: '$remittance_code' },
        mobilenumber: { $first: '$mobilenumber' },
        country_code: { $first: '$country_code' },
        remittance_secretkey: { $first: '$remittance_secretkey' },
        remittance_apikey: { $first: '$remittance_apikey' },
        createdAt: { $first: '$createdAt' },
        customerType: { $first: '$customerType' },
        groupType: { $first: '$groupType' },
        currency: { $first: '$currency.currency' },
        priority: { $first: '$priority' },
        name: { $first: '$name' },
        bankBalance: { $first: '$balance' },
        id: { $first: '$_id' },
        org_userid: { $first: '$org_userid._id' },
        orgemail: { $first: '$org_userid.email' },
        orgid: { $first: '$org_userid.id' },
        org_customerid: { $first: '$org_customerid._id' },
        orgcustomeremail: { $first: '$org_customerid.email' },
        orgusers: { $first: '$orgusers' },
        currency_id: { $first: '$currency._id' },
        firstname: { $first: '$firstname' },
        lastname: { $first: '$lastname' },
        middlename: { $first: '$middlename' },
        gender: { $first: '$gender' },
        dateofbirth: { $first: '$dateofbirth' },
        isBusiness: { $first: '$isBusiness' },
        balance: { $first: '$wallet.balance' },
        updated_balance: { $first: '$wallet.updated_balance' },
        last_balance: { $first: '$wallet.last_balance' },
      }
    },
    {
      $project: {
        _id: 1,
        id: 1,
        VATYPE: 1,
        accountNumber: 1,
        orgemail: 1,
        bankpdname: 1,
        bankpdcountry: 1,
        org_userid: 1,
        org_customerid: 1,
        orgcustomeremail: 1,
        orgusers: 1,
        bankpd_id: 1,
        currency_id: 1,
        name: 1,
        currency: 1,
        totalCredit: 1,
        totalDebit: 1,
        priority: 1,
        swift: 1,
        bank: 1,
        bankAddress: 1,
        createdAt: 1,
        bankBalance: 1,
        AccountBalanceReconciliationStatus: 1,
        status: 1,
        remittance_apikey: 1,
        remittance_secretkey: 1,
        country_code: 1,
        mobilenumber: 1,
        remittance_code: 1,
        customerType: 1,
        groupType: 1,
        firstname: 1,
        lastname: 1,
        middlename: 1,
        gender: 1,
        dateofbirth: 1,
        isBusiness: 1,
        orgid: 1,
        balance: 1,
        updated_balance: 1,
        last_balance: 1,
        correspondent_swift: 1,
        branch: 1,
        correspondent_bank: 1
      }
    },
  ]);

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
      table += '<th >org Id</th>';
      table += '<th >balance</th>';
      table += '<th >credit</th>';
      table += '<th >debit</th>';
      table += '<th >old balance</th>';
      table += '<th >Bank Name</th>';
      table += '<th >Swift Code</th>';
      table += '<th >Currency</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.accountNumber + '</td>';
        table += '<td>' + row.name + '</td>';
        table += '<td>' + row.orgid + '</td>';
        table += '<td>' + row.balance + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.last_balance + '</td>';
        table += '<td>' + row.bank + '</td>';
        table += '<td>' + row.swift + '</td>';
        table += '<td>' + row.currency + '</td>';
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
          orgid: 'orgid',
          balance: 'balance',
          credit: 'credit',
          debit: 'debit',
          last_balance: 'last_balance',
          bank: 'Bank Name',
          swift: 'Swift Code',
          currency: 'Currency'
        }
      ];
      for (let i in statement) {
        let row = statement[i];
        rows.push({
          accountNumber: row.accountNumber,
          name: row.name,
          orgid: row.orgid,
          balance: row.balance,
          credit: row.credit,
          debit: row.debit,
          last_balance: row.last_balance,
          bank: row.bank,
          swift: row.swift,
          currency: row.currency
        });
      }
      filename = `VAccount_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const exportVAReport = async (flag: string, user: any) => {
  let filter: any = {};

  const statement = await VaultsVA.aggregate([
    {
      $match: filter
    },
    {
      $lookup: {
        from: 'bank_providers',
        localField: 'bankpd_id',
        foreignField: '_id',
        as: 'bankpd_id'
      }
    },
    {
      $unwind: {
        path: '$bankpd_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$wallet',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'accountstatement_clientledgers',
        localField: '_id',
        foreignField: 'va_accountid',
        as: 'clientledgers'
      }
    },
    {
      $lookup: {
        from: 'accountstatement_masters',
        localField: 'clientledgers.master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      // Add a new field for vaBalance, setting it to wallet.balance if present, or 0 if wallet is empty  
      $addFields: {
        vaBalance: {
          $ifNull: ['$wallet.balance', 0] // Use wallet.balance or default to 0  
        }
      }
    },
    {
      $addFields: {
        clientledgers: {
          $map: {
            input: '$clientledgers',
            as: 'ledger',
            in: {
              $mergeObjects: [
                '$$ledger',
                {
                  master: {
                    $arrayElemAt: [
                      {
                        $filter: {
                          input: '$master_id',
                          as: 'master',
                          cond: { $eq: ['$$master._id', '$$ledger.master_id'] }
                        }
                      },
                      0 // Extract the matched document  
                    ]
                  }
                }
              ]
            }
          }
        }
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_userid',
        foreignField: '_id',
        as: 'org_userid'
      }
    },
    {
      $unwind: {
        path: '$org_userid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $sort: { 'vaBalance': -1 }
    },
  ]);

  interface ClientLedger {
    date: any; // Assuming createdAt is stored as a string initially  
    accountBalance: number;
    master: any
  }
  const Q12024 = new Date(2024, 2, 31);   // March 31, 2024  
  const Q22024 = new Date(2024, 5, 30);   // March 31, 2024  
  const Q32024 = new Date(2024, 8, 30);   // March 31, 2024  
  const Q42024 = new Date(2024, 11, 31);   // March 31, 2024  
  const Q12025 = new Date(2025, 2, 31);   // March 31, 2024  
  const Q22025 = new Date(2025, 5, 30);   // March 31, 2024  
  const Q32025 = new Date(2025, 8, 30);   // March 31, 2024  
  const Q42025 = new Date(2025, 11, 31);   // March 31, 2024  

  const processDocuments = async (documents: any[]) => {
    for (const document of documents) {
      if (document.clientledgers && document.clientledgers.length > 0) {
        const firstQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q12024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const secondQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q22024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const thirdQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q32024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const fourthQuarterLedgers2024: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q42024;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const firstQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q12025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const secondQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q22025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const thirdQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q32025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));
        const fourthQuarterLedgers2025: any = await document.clientledgers.filter((ledger: ClientLedger) => {
          const masterDate = ledger.master?.date;
          return masterDate <= Q42025;
        }).sort((a: any, b: any) => (b.master.date - a.master.date));

        const lastFirstQuarterBalance2024 = firstQuarterLedgers2024.length > 0 ? firstQuarterLedgers2024[firstQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastSecondQuarterBalance2024 = secondQuarterLedgers2024.length > 0 ? secondQuarterLedgers2024[secondQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastThirdQuarterBalance2024 = thirdQuarterLedgers2024.length > 0 ? thirdQuarterLedgers2024[thirdQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastFourthQuarterBalance2024 = fourthQuarterLedgers2024.length > 0 ? fourthQuarterLedgers2024[fourthQuarterLedgers2024.length - 1].accountBalance : '0.00';
        const lastFirstQuarterBalance2025 = firstQuarterLedgers2025.length > 0 ? firstQuarterLedgers2025[firstQuarterLedgers2025.length - 1].accountBalance : '0.00';
        const lastSecondQuarterBalance2025 = secondQuarterLedgers2025.length > 0 ? secondQuarterLedgers2025[secondQuarterLedgers2025.length - 1].accountBalance : '0.00';
        const lastThirdQuarterBalance2025 = thirdQuarterLedgers2025.length > 0 ? thirdQuarterLedgers2025[thirdQuarterLedgers2025.length - 1].accountBalance : '0.00';
        const lastFourthQuarterBalance2025 = fourthQuarterLedgers2025.length > 0 ? fourthQuarterLedgers2025[fourthQuarterLedgers2025.length - 1].accountBalance : '0.00';
        document.Q12024 = lastFirstQuarterBalance2024;
        document.Q22024 = lastSecondQuarterBalance2024;
        document.Q32024 = lastThirdQuarterBalance2024;
        document.Q42024 = lastFourthQuarterBalance2024;
        document.Q12025 = lastFirstQuarterBalance2025;
        document.Q22025 = lastSecondQuarterBalance2025;
        document.Q32025 = lastThirdQuarterBalance2025;
        document.Q42025 = lastFourthQuarterBalance2025;
      } else {
        document.Q12024 = 0
        document.Q22024 = 0
        document.Q32024 = 0
        document.Q42024 = 0
        document.Q12025 = 0
        document.Q22025 = 0
        document.Q32025 = 0
        document.Q42025 = 0
      }
    }
  }

  await processDocuments(statement)
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Report_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        `<table style='width:100%; font-size:8px; border-collapse: collapse;'>
            <tbody>
                <tr>
                    <td colspan="4"></td>
                    <td colspan="8" style="padding: 10px 5px; border: 1px solid #1E90FF; font-weight: bold; font-size: 10px; text-align: center; background-color: #277ace; color: white;">VA Balance</td>
                </tr>
                <tr>
                    <td colspan="4" style="padding: 10px 5px; font-weight: bold;"></td>
                    <td colspan="4" style="padding: 10px 5px; border: 1px solid #1E90FF; font-weight: bold; text-align: center; background-color: #1d81e6; color: white; width: 20%">2024</td>
                    <td colspan="4" style="padding: 10px 5px; border: 1px solid #1E90FF; font-weight: bold; text-align: center; background-color: #1d81e6; color: white; width: 20%">2025</td>
                </tr>
                <tr>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white;">Org Name</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white;">VA Name</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white;">VA Number</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 7%; white-space: pre;">VA Active \n (yes / no)?</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q1</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q2</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q3</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q4</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q1</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q2</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q3</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF; text-align: center; font-weight: bold; background-color: #1E90FF; color: white; width: 5%">Q4</td>
                </tr>`

      statement.forEach(function (row) {
        table += `<tr>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${row.org_userid?.username}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${row.name}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${row.accountNumber}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${row.status ? 'yes' : 'no'}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q12024).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q22024).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q32024).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q42024).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q12025).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q22025).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q32025).toFixed(2)}</td>
                    <td style="padding: 5px; border: 1px solid #1E90FF;">${Number(row.Q42025).toFixed(2)}</td>
                </tr>`
      });
      table += '</tbody></table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          accountNumber: 'Account Number',
          name: 'Account Holder Name',
          orgid: 'orgid',
          balance: 'balance',
          credit: 'credit',
          debit: 'debit',
          last_balance: 'last_balance',
          bank: 'Bank Name',
          swift: 'Swift Code',
          currency: 'Currency'
        }
      ];
      for (let i in statement) {
        let row = statement[i];
        rows.push({
          accountNumber: row.accountNumber,
          name: row.name,
          orgid: row.orgid,
          balance: row.balance,
          credit: row.credit,
          debit: row.debit,
          last_balance: row.last_balance,
          bank: row.bank,
          swift: row.swift,
          currency: row.currency
        });
      }
      filename = `VAccount_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const balance_update = async (
  balance: number,
  id: IVAccount,
  last_balance: number
) => {
  let row: any = {}
  const item = await VaultsVaWallet.findOne({ valultsva_id: id })
  if (item) {
    // if (item.balance + balance < 0) {
    //   return false;
    // }
    row = {
      last_balance: item.balance,
      updated_balance: balance,
      balance: item.balance + balance,
      valultsva_id: id
    }
  } else {
    // if (balance < 0) {
    //   return false
    // }
    row = {
      last_balance: last_balance,
      updated_balance: balance,
      balance: balance,
      valultsva_id: id
    }
  }
  const rdata: any = await VaultsVaWallet.findOneAndUpdate({ valultsva_id: row.valultsva_id }, row, { new: true, upsert: true });
  // const sh = await VaultsVaWalletHistory.create(row)
  // const sl = await store_log({
  //   balance: balance,
  //   userid: user._id,
  //   runningBalance: rdata.balance,
  //   prevBalance: previtem.balance,
  //   master_bank_id: rdata._id
  // });
  // return sl;
  return rdata
};

export const getVaultsVaAll = async (user: any) => {
  let filter: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    // let _ids = [];
    // let d = await ClientUser.find({ user_id: user._id }).populate(
    //   'vir_acc_num'
    // );
    // _ids = d.map((d) => d.vir_acc_num._id);
    // filter = { ...filter,$or: [{ _id: { $in: _ids } }, { org_userid: objectId(user._id) }] };
    filter = { $or: [{ org_userid: objectId(user._id) }, { [`orgusers.${user._id}`]: true }], status: true };

  } else {

  }
  return await VaultsVA.find(filter)
};

export const getMasterVaultsVaAll = async (user: any) => {
  const rdata = await AccountstatementMaster.aggregate([
    // {
    //   $match: match
    // },
    {
      $lookup: {
        from: 'accountstatements',
        localField: 'accountst_id',
        foreignField: '_id',
        as: 'accountst_id'
      }
    },
    {
      $unwind: {
        path: '$accountst_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'accountst_id.org_userid',
        foreignField: '_id',
        as: 'org_userid'
      }
    },
    {
      $unwind: {
        path: '$org_userid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'accountst_id.bank_id',
        foreignField: '_id',
        as: 'bank_id'
      }
    },
    {
      $unwind: {
        path: '$bank_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $project: {
        availableBalance: "$accountst_id.availableBalance",
        bankDetail: "$accountst_id.bankDetail",
        clientVANumber: "$accountst_id.clientVANumber",
        createdAt: "$accountst_id.createdAt",
        credit: "$accountst_id.credit",
        date: "$accountst_id.date",
        debit: "$accountst_id.debit",
        // ledgerBalance:"$accountst_id.ledgerBalance",
        // openingBalance:"$accountst_id.openingBalance",
        // runningBalance:"$accountst_id.runningBalance",
        statementType: "$accountst_id.statementType",
        trxDesp1: "$accountst_id.trxDesp1",
        trxDesp2: "$accountst_id.trxDesp2",
        uetrReference: "$accountst_id.uetrReference",
        updatedAt: "$accountst_id.updatedAt",
        bank_id: "$bank_id",
        transactionId: "$transactionId",
        org_userid: "$org_userid",
        valueDate: "$accountst_id.valueDate",
        id: "$accountst_id._id",
        // _id:"$accountst_id._id",
      }
    },
    {
      $sort: {
        createdAt: -1
      }
    },
  ]);
  return rdata
};

// export const store_log = async ({
//   balance,
//   userid,
//   runningBalance,
//   prevBalance,
//   master_bank_id
// }: {
//   balance: number;
//   userid: Types.ObjectId;
//   runningBalance: number;
//   prevBalance: number;
//   master_bank_id: Types.ObjectId;
// }) => {
//   const row = {
//     date: new Date(),
//     credit: balance > 0 ? Math.abs(balance) : 0,
//     debit: balance < 0 ? Math.abs(balance) : 0,
//     runningBalance,
//     prevBalance,
//     userid,
//     master_bank_id
//   };
//   return await AccountstatementMaster.create(row);
// };

export const getAccountNumberGenerate = async ({ min, max, prefix }: { min: number, max: number, prefix: number }) => {
  let AvailableNumber: string = ""
  while (1) {
    const Number = (prefix).toString() + (Math.floor(Math.random() * (max - min + 1) + min)).toString();
    const isExist = await VaultsVA.findOne({ accountNumber: Number });
    if (!isExist) {
      AvailableNumber = Number
      break;
    }
  }
  return AvailableNumber
  // return rdata
}

export const validateAccountNumber = async (account_number: number) => {
  const isExist = await VaultsVA.findOne({ accountNumber: account_number });
  if (isExist) {
    return false
  } else {
    return true
  }
}