import httpStatus from 'http-status';
import { PagenationProps, Pagination } from 'index';
import {
  Accountstatement,
  AccountstatementClient,
  AccountstatementMaster,
  AccountStatementPOBO,
  BankProvider,
  ClientUser,
  IAccountstatement,
  IAccountstatementClient,
  IAccountstatementMaster,
  IUser,
  VaultsVA
} from '../models';
import { sendError } from '../utils';
import { Response } from 'express';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin, objectId } from '../utils/library';

type queryType = {
  bankDetail: string;
  credit: string;
  debit: string;
  runningBalance: string;
  trxDesp1: string;
  clientVANumber: string;
  uetrReference: string;
  statementType: string;
  trxDesp2: string;
  dateFrom: string | null | undefined;
  dateTo: string | null | undefined;
  valueDateFrom: string | null | undefined;
  valueDateTo: string | null | undefined;
};

const filterByDate = (dateFrom: string, dateTo: string) => {
  const fromDate = new Date(dateFrom);
  fromDate.setUTCHours(0, 0, 0, 0);

  // Set up the date range for the entire day in UTC
  let toDate;
  if (dateTo) {
    toDate = new Date(dateTo);
  } else {
    toDate = new Date(fromDate);
  }
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  return {
    $gte: fromDate,
    $lt: toDate
  };
};

export const getStatementByPaginate = async (
  params: PagenationProps,
  query?: queryType
) => {
  let match: any = {};
  if (query) {
    Object.keys(query).map(
      (key: string) =>
        (match[key] = new RegExp(query[key as keyof queryType] as string, 'i'))
    );
    // if (query.dateFrom) {
    //   delete match.dateFrom;
    //   delete match.dateTo;
    //   match.date = filterByDate(query.dateFrom, query.dateTo);
    // }
    // if (query.valueDateFrom) {
    //   delete match.valueDateFrom;
    //   delete match.valueDateTo;
    //   match.valueDate = filterByDate(query.valueDateFrom, query.valueDateTo);
    // }
    delete match.credit;
    delete match.debit;
    if (!isNaN(parseInt(query.credit as string))) {
      match.credit = {
        $gte: parseInt(query.credit as string)
      };
    }
    if (!isNaN(parseInt(query.debit as string))) {
      match.debit = {
        $gte: parseInt(query.debit as string)
      };
    }
  }

  return Accountstatement.paginate(
    match,
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );

};

export const export_statement = async (flag: string) => {
  const statement = await Accountstatement.find();
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Accountstatement_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Date</th>';
      table += '<th >Value Date</th>';
      table += '<th >Transaction Description 1</th>';
      table += '<th >Statement Type</th>';
      table += '<th >Client VA Number</th>';
      table += '<th >UETR Reference</th>';
      table += '<th style="width: 25%;">Transaction Description 2</th>';
      table += '<th >Debit</th>';
      table += '<th style="width: 40px" >Credit</th>';
      table += '<th >Running Balance</th>';
      table += '<th >Bank Account Detail</th>';
      table += '<th >Opening Balance</th>';
      table += '<th >Ledger Balance</th>';
      table += '<th >Available Balance</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + new Date(row.date).toDateString() + '</td>';
        table += '<td>' + new Date(row.valueDate).toDateString() + '</td>';
        table += '<td>' + row.trxDesp1 + '</td>';
        table += '<td>' + row.statementType + '</td>';
        table += '<td>' + row.clientVANumber + '</td>';
        table += '<td>' + row.uetrReference + '</td>';
        table += '<td>' + row.trxDesp2 + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '<td>' + row.runningBalance + '</td>';
        table += '<td>' + row.bankDetail + '</td>';
        // table += '<td>' + row.openingBalance + '</td>';
        // table += '<td>' + row.ledgerBalance + '</td>';
        // table += '<td>' + row.availableBalance + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          date: 'Date',
          valueDate: 'Value Date',
          trxDesp1: 'Transaction Description 1',
          statementType: 'Statement Type',
          clientVANumber: 'Client VA Number',
          uetrReference: 'UETR Reference',
          trxDesp2: 'Transaction Description 2',
          debit: 'Debit',
          credit: 'Credit',
          runningBalance: 'Running Balance',
          bankDetail: 'Bank Account Detail',
          // openingBalance: 'Opening Balance',
          // ledgerBalance: 'Ledger Balance',
          // availableBalance: 'Available Balance'
        }
      ];
      for (let i in statement) {
        rows.push({
          date: new Date(statement[i].date).toDateString(),
          valueDate: new Date(statement[i].valueDate).toDateString(),
          trxDesp1: statement[i].trxDesp1,
          statementType: statement[i].statementType,
          clientVANumber: statement[i].clientVANumber,
          uetrReference: statement[i].uetrReference,
          trxDesp2: statement[i].trxDesp2,
          debit: statement[i].debit,
          credit: statement[i].credit,
          runningBalance: statement[i].runningBalance,
          bankDetail: statement[i].bankDetail,
          // openingBalance: statement[i].openingBalance,
          // ledgerBalance: statement[i].ledgerBalance,
          // availableBalance: statement[i].availableBalance
          // userid: statement[i].userid.toString()
        });
      }
      filename = `Accountstatement_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const createStatement = async (
  params: Partial<IAccountstatement>,
  res: Response
): Promise<IAccountstatement | false> => {
  if (await Accountstatement.isTrxDesp2Taken(params.trxDesp2)) {
    sendError({
      res,
      message: 'Transaction Description 2 is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  return await Accountstatement.create(params);
};

export const createImportStatement = async (
  params: Partial<IAccountstatement>,
  res: Response
): Promise<IAccountstatement | false> => {
  if (await Accountstatement.isTrxDesp2Taken(params.trxDesp2)) {
    return false;
  }
  return await Accountstatement.create(params);
};
export const createImportMaterStatement = async (
  params: Partial<IAccountstatementMaster>,
  res: Response
): Promise<IAccountstatementMaster | false> => {
  if (await AccountstatementMaster.isTrxDesp2Taken(params.trxDesp2)) {
    return false;
  }
  return await AccountstatementMaster.create(params);
};

// export const createMasterLedger = async (params: Partial<IAccountstatementMaster>,): Promise<IAccountstatementMaster | false> => {
//   return await AccountstatementMaster.create(params);
// };

export const createImportClientStatement = async (
  params: Partial<IAccountstatementClient>
): Promise<IAccountstatementClient | false> => {
  const isData = await VaultsVA.findOne({
    accountNumber: params.clientVANumber
  });
  if (!isData) return false;
  if (await AccountstatementClient.isTrxDesp2Taken(params.trxDesp2)) {
    return false;
  }
  return await AccountstatementClient.create(params);
};

export const updateStatement = async (param: Partial<IAccountstatement>) => {
  return await Accountstatement.findByIdAndUpdate(param.id, param, {
    new: true
  });
};

export const deleteStatement = async (id: string) => {
  return await Accountstatement.findByIdAndDelete(id);
};

export const getStatementLedgerByPaginate = async (
  params: PagenationProps,
  query?: queryType,
  user?: any
) => {
  let match: any = {};
  let sort: any = {
    date: -1
  };
  if (params.sort && params.sort.field === 'date') {
    if (params.sort.sort == 'asc') {
      sort = {
        date: 1
      };
    } else {
      sort = {
        date: -1
      };
    }
  }

  if (query) {
    Object.keys(query).map(
      (key: string) =>
        (match[key] = new RegExp(query[key as keyof queryType] as string, 'i'))
    );
    if (query.dateFrom) {
      delete match.dateFrom;
      delete match.dateTo;
      match.date = filterByDate(query.dateFrom, query.dateTo);
    }
    if (query.valueDateFrom) {
      delete match.valueDateFrom;
      delete match.valueDateTo;
      match.valueDate = filterByDate(query.valueDateFrom, query.valueDateTo);
    }
    delete match.credit;
    delete match.debit;
    if (!isNaN(parseInt(query.credit as string))) {
      match.credit = {
        $gte: parseInt(query.credit as string)
      };
    }
    if (!isNaN(parseInt(query.debit as string))) {
      match.debit = {
        $gte: parseInt(query.debit as string)
      };
    }
  }
  if (!isSuperAdmin(user.permissionId._id)) {
    // filter = { _id: user.bankAccount };
    let _ids = [];
    let d: any = await ClientUser.find({ user_id: user._id }).populate(
      'vir_acc_num'
    );
    for (let i in d) {
      if (d[i].vir_acc_num && d[i].vir_acc_num.accountNumber) {
        _ids.push(d[i].vir_acc_num.accountNumber)
      }
    }
    match.clientVANumber = { $in: _ids };
  }
  // return Accountstatement.paginate(
  //   match,
  //   { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  // );
  const rdata = await Accountstatement.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'clientVANumber',
        foreignField: 'accountNumber',
        as: 'vaults-va'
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
  const totalCount = await Accountstatement.countDocuments(match);
  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  };
};

export const export_statementLedger = async (flag: string, user: any) => {
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    let _ids = [];
    let d = await ClientUser.find({ user_id: user._id }).populate(
      'vir_acc_num'
    );
    _ids = d.map((d: any) => d.vir_acc_num.accountNumber);
    match.clientVANumber = { $in: _ids };
  }

  const statement = await Accountstatement.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'clientVANumber',
        foreignField: 'accountNumber',
        as: 'vaults-va'
      }
    },
    {
      $sort: {
        order: -1
      }
    }
  ]);

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Accountstatement_Ledger_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Date</th>';
      table += '<th >Transaction Description 1</th>';
      table += '<th >Statement Type</th>';
      table += '<th >Client Bank Account Name</th>';
      table += '<th >Client VA Number</th>';
      table += '<th >UETR Reference</th>';
      table += '<th style="width: 25%;">Transaction Description 2</th>';
      table += '<th >Debit</th>';
      table += '<th style="width: 40px" >Credit</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + new Date(row.date).toDateString() + '</td>';
        table += '<td>' + row.trxDesp1 + '</td>';
        table += '<td>' + row.statementType + '</td>';
        table +=
          '<td>' +
          (row && row['vaults-va'] && row['vaults-va'].length
            ? row['vaults-va'][0].name
            : '') +
          '</td>';
        table += '<td>' + row.clientVANumber + '</td>';
        table += '<td>' + row.uetrReference + '</td>';
        table += '<td>' + row.trxDesp2 + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          date: 'Date',
          trxDesp1: 'Transaction Description 1',
          statementType: 'Statement Type',
          ClientBankAccountName: 'Client Bank Account Name',
          clientVANumber: 'Client VA Number',
          uetrReference: 'UETR Reference',
          trxDesp2: 'Transaction Description 2',
          debit: 'Debit',
          credit: 'Credit'
        }
      ];
      for (let i in statement) {
        let row = statement[i];
        rows.push({
          date: new Date(statement[i].date).toDateString(),
          trxDesp1: statement[i].trxDesp1,
          statementType: statement[i].statementType,
          ClientBankAccountName:
            row && row['vaults-va'] && row['vaults-va'].length
              ? row['vaults-va'][0].name
              : '',
          clientVANumber: statement[i].clientVANumber,
          uetrReference: statement[i].uetrReference,
          trxDesp2: statement[i].trxDesp2,
          debit: statement[i].debit,
          credit: statement[i].credit
        });
      }
      filename = `Accountstatement_Ledger_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const get_total_ledger_balance = async (user: IUser) => {
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    let accounts: any = [];
    let culist: any = await ClientUser.find({ user_id: user._id }).populate(
      'vir_acc_num'
    );
    for (let i in culist) {
      if (culist[i].vir_acc_num && culist[i].vir_acc_num.accountNumber) {
        accounts.push(culist[i].vir_acc_num.accountNumber)
      }
    }
    match.clientVANumber = { $in: accounts };
  } else {
    // accounts = await ClientUser.find().populate("vir_acc_num");
    // let accountNumber = accounts.map((d:any) => d.vir_acc_num.accountNumber);
    // let _ids = accounts.map((d:any) => d.vir_acc_num._id);
    // match.clientVANumber = {$in: accountNumber};
    // query2._id = {$in: _ids}
  }

  let Total_ledger_balance = 0;
  const result = await Accountstatement.aggregate([
    {
      $match: match
    },
    {
      $group: {
        _id: null,
        totalCredit: { $sum: '$credit' },
        totalDebit: { $sum: '$debit' }
      }
    },
    {
      $project: {
        _id: 0,
        totalCredit: '$totalCredit',
        totalDebit: '$totalDebit',
        Total_ledger_balance: { $subtract: ['$totalCredit', '$totalDebit'] }
      }
    }
  ]);
  if (result.length) {
    Total_ledger_balance = result[0].Total_ledger_balance;
  }
  return Total_ledger_balance;
};

export const get_ledgerBalance = async (user: any) => {
  let query2: any = {};
  // let accounts: any = [];
  let Total_ledger_balance = await get_total_ledger_balance(user);
  if (!isSuperAdmin(user.permissionId._id)) {
    // accounts = await ClientUser.find({ user_id: user._id }).populate(
    //   'vir_acc_num'
    // );
    // let _ids = accounts.map((d: any) => d.vir_acc_num._id);

    // let accounts: any = [];
    // let culist:any = await ClientUser.find({ user_id: user._id }).populate(
    //   'vir_acc_num'
    // );
    // for (let i in culist) {
    //   if (culist[i].vir_acc_num && culist[i].vir_acc_num._id) {
    //     accounts.push(culist[i].vir_acc_num._id)
    //   }
    // }
    // query2 = { ...query2,$or: [{ _id: { $in: accounts } }, { org_userid: objectId(user._id) }], status: true };
    query2 = { ...query2, $or: [{ org_userid: objectId(user._id) }, { [`orgusers.${user._id}`]: true }], status: true };

    // query2._id = { $in: accounts };
  } else {
    // accounts = await ClientUser.find().populate("vir_acc_num");
    // let accountNumber = accounts.map((d:any) => d.vir_acc_num.accountNumber);
    // let _ids = accounts.map((d:any) => d.vir_acc_num._id);
    // match.clientVANumber = {$in: accountNumber};
    // query2._id = {$in: _ids}
  }

  const d = await VaultsVA.aggregate([
    {
      $match: query2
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
        from: 'accountstatements',
        localField: 'accountNumber',
        foreignField: 'clientVANumber',
        as: 'statements'
      }
    },
    {
      $unwind: {
        path: '$statements',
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
      $group: {
        _id: '$_id',
        totalCredit: { $sum: '$statements.credit' },
        totalDebit: { $sum: '$statements.debit' },
        currency: { $first: '$currency.currency' },
        accountNumber: { $first: '$accountNumber' },
        priority: { $first: '$priority' },
        name: { $first: '$name' },
        VATYPE: { $first: '$VATYPE' },
        bank: { $first: '$bankpd_id.bank_name' },
        correspondent_bank: { $first: '$bankpd_id.correspondent_bank' },
        branch: { $first: '$bankpd_id.branch' },
        correspondent_swift: { $first: '$bankpd_id.correspondent_swift' },
        bankAddress: { $first: '$bankpd_id.bank_address' },
        bankpdname: { $first: '$bankpd_id.name' },
        bankpdcountry: { $first: '$bankpd_id.country_code' },
        swift: { $first: '$bankpd_id.swift_code' },
        bankpd_id: { $first: '$bankpd_id._id' },
        balance: { $first: '$wallet.balance' },

      }
    },
    {
      $project: {
        _id: 1,
        accountNumber: 1,
        name: 1,
        currency: 1,
        totalCredit: 1,
        totalDebit: 1,
        priority: 1,
        balance: 1,
        swift: 1,
        bank: 1,
        bankAddress: 1,
        correspondent_bank: 1,
        branch: 1,
        correspondent_swift: 1,
        bankpdname: 1,
        bankpdnabankpdcountryme: 1,
        bankpd_id: 1,
        VATYPE: 1
      }
    }
  ]);

  let query_: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    query_.user_id = user._id;
  }

  const IbanInfoes = await ClientUser.aggregate([
    {
      $match: query_
    },
    {
      $group: {
        _id: '$pspName'
      }
    },
    {
      $lookup: {
        from: 'pay_services',
        localField: '_id',
        foreignField: '_id',
        as: 'psp'
      }
    },
    {
      $unwind: {
        path: '$psp'
      }
    },
    {
      $project: {
        name: '$psp.name'
      }
    }
  ]);

  const vabankpd = await VaultsVA.aggregate([
    {
      $match: query2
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
      $group: {
        _id: '$bankpd_id._id',
        balance: { $sum: '$wallet.balance' },
        provider_name: { $first: '$bankpd_id.provider_name' },
        prefix: { $first: '$bankpd_id.prefix' },
        correspondent_bank: { $first: '$bankpd_id.correspondent_bank' },
        branch: { $first: '$bankpd_id.branch' },
        correspondent_swift: { $first: '$bankpd_id.correspondent_swift' },
        bankAddress: { $first: '$bankpd_id.bank_address' },
        bankpdname: { $first: '$bankpd_id.bank_name' },
        swift: { $first: '$bankpd_id.swift_code' },
        bankpd_id: { $first: '$bankpd_id._id' },
        currency: { $first: '$currency.currency' },
      }
    },
  ]);

  return {
    Total_ledger_balance,
    accounts: d,
    psplist: IbanInfoes,
    vabankpd
  };
};

export const totalStatementLedger = async (user: IUser) => {
  let Total_ledger_balance = await get_total_ledger_balance(user);
  let Total_transit = await get_total_transit(user);
  let Total_funds = Total_ledger_balance - Total_transit;
  let Pending_credit = await Pending_credit_balance(user);
  return {
    Total_ledger_balance,
    Total_transit,
    Total_funds,
    Pending_credit
  };
};

export const get_total_transit = async (user: IUser) => {
  let filter: any = {};
  if (!isSuperAdmin(user.permissionId._id)) {
    filter.request_user = user._id;
  }
  let amt = 0;
  const rdata = await AccountStatementPOBO.aggregate([
    {
      $match: filter
    },
    {
      $group: {
        _id: null,
        amount: { $sum: '$amount' }
      }
    }
  ]);
  if (rdata && rdata.length) {
    amt = rdata[0].amount;
  }
  return amt;
};

export const Pending_credit_balance = async (user: IUser) => {
  let match: any = {};
  match.date = filterByDate(new Date().toString(), new Date().toString());
  if (!isSuperAdmin(user.permissionId._id)) {

    let accounts: any = [];
    let culist: any = await ClientUser.find({ user_id: user._id }).populate(
      'vir_acc_num'
    );
    for (let i in culist) {
      if (culist[i].vir_acc_num && culist[i].vir_acc_num.accountNumber) {
        accounts.push(culist[i].vir_acc_num.accountNumber)
      }
    }
    match.clientVANumber = { $in: accounts };

  }
  let amt = 0;
  const rdata = await Accountstatement.aggregate([
    {
      $match: match
    },
    {
      $group: {
        _id: null,
        amount: { $sum: '$credit' }
      }
    }
  ]);
  if (rdata && rdata.length) {
    amt = rdata[0].amount;
  }
  return amt;
};

export const getStatementClientByPaginate = async (
  params: PagenationProps,
  query?: queryType
) => {
  let match: any = {};
  if (query) {
    Object.keys(query).map(
      (key: string) =>
        (match[key] = new RegExp(query[key as keyof queryType] as string, 'i'))
    );
    if (query.dateFrom) {
      delete match.dateFrom;
      delete match.dateTo;
      match.date = filterByDate(query.dateFrom, query.dateTo);
    }
    if (query.valueDateFrom) {
      delete match.valueDateFrom;
      delete match.valueDateTo;
      match.valueDate = filterByDate(query.valueDateFrom, query.valueDateTo);
    }
    delete match.credit;
    delete match.debit;
    if (!isNaN(parseInt(query.credit as string))) {
      match.credit = {
        $gte: parseInt(query.credit as string)
      };
    }
    if (!isNaN(parseInt(query.debit as string))) {
      match.debit = {
        $gte: parseInt(query.debit as string)
      };
    }
  }
  let params_ = {
    page: 0,
    pageSize: 10
  };
  const totalCount = await AccountstatementClient.countDocuments(match);
  if (totalCount < params.page * params.pageSize) {
    params_ = {
      page: 0,
      pageSize: 10
    };
  } else {
    params_ = params;
  }
  const rdata = await AccountstatementClient.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'clientVANumber',
        foreignField: 'accountNumber',
        as: 'vaults-va'
      }
    },
    {
      $sort: {
        order: -1
      }
    },
    {
      $skip: params_.page * params_.pageSize
    },
    {
      $limit: params_.pageSize
    }
  ]);
  // await Make_data()
  return {
    data: rdata,
    page: params_.page,
    limit: params_.pageSize,
    totalPages: totalCount / params_.pageSize,
    totalCount: totalCount
  };
};

export const export_statement_client = async (flag: string) => {
  const statement = await AccountstatementClient.find();
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `AccountstatementClient_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Date</th>';
      table += '<th >Value Date</th>';
      table += '<th >Transaction Description 1</th>';
      table += '<th >Statement Type</th>';
      table += '<th >Client VA Number</th>';
      table += '<th >UETR Reference</th>';
      table += '<th style="width: 25%;">Transaction Description 2</th>';
      table += '<th >Debit</th>';
      table += '<th style="width: 40px" >Credit</th>';
      table += '<th >Running Balance</th>';
      table += '<th >Bank Account Detail</th>';
      // table += '<th >Opening Balance</th>';
      // table += '<th >Ledger Balance</th>';
      // table += '<th >Available Balance</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + new Date(row.date).toDateString() + '</td>';
        table += '<td>' + new Date(row.valueDate).toDateString() + '</td>';
        table += '<td>' + row.trxDesp1 + '</td>';
        table += '<td>' + row.statementType + '</td>';
        table += '<td>' + row.clientVANumber + '</td>';
        table += '<td>' + row.uetrReference + '</td>';
        table += '<td>' + row.trxDesp2 + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '<td>' + row.runningBalance + '</td>';
        table += '<td>' + row.bankDetail + '</td>';
        // table += '<td>' + row.openingBalance + '</td>';
        // table += '<td>' + row.ledgerBalance + '</td>';
        // table += '<td>' + row.availableBalance + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          date: 'Date',
          valueDate: 'Value Date',
          trxDesp1: 'Transaction Description 1',
          statementType: 'Statement Type',
          clientVANumber: 'Client VA Number',
          uetrReference: 'UETR Reference',
          trxDesp2: 'Transaction Description 2',
          debit: 'Debit',
          credit: 'Credit',
          runningBalance: 'Running Balance',
          bankDetail: 'Bank Account Detail',
          // openingBalance: 'Opening Balance',
          // ledgerBalance: 'Ledger Balance',
          // availableBalance: 'Available Balance'
        }
      ];
      for (let i in statement) {
        rows.push({
          date: new Date(statement[i].date).toDateString(),
          valueDate: new Date(statement[i].valueDate).toDateString(),
          trxDesp1: statement[i].trxDesp1,
          statementType: statement[i].statementType,
          clientVANumber: statement[i].clientVANumber,
          uetrReference: statement[i].uetrReference,
          trxDesp2: statement[i].trxDesp2,
          debit: statement[i].debit,
          credit: statement[i].credit,
          runningBalance: statement[i].runningBalance,
          bankDetail: statement[i].bankDetail,
          // openingBalance: statement[i].openingBalance,
          // ledgerBalance: statement[i].ledgerBalance,
          // availableBalance: statement[i].availableBalance
          // userid: statement[i].userid.toString()
        });
      }
      filename = `Accountstatement_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const Make_data = async () => {
  const rdata: any = await Accountstatement.find().lean();
  for (let i in rdata) {
    await createImportClientStatement(rdata[i]);
  }
};

export const getFlaggedStatementClient = async () => {
  return await AccountstatementClient.find({ isFlagged: true });
};

export const updateStatementClient = async (
  param: Partial<IAccountstatementClient>
) => {
  return await AccountstatementClient.findByIdAndUpdate(param.id, param, {
    new: true
  });
};
