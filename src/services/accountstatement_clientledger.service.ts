import { PagenationProps } from 'index';
import { IUser, VaultsVaWalletHistory, IVaultsVAWalletHistory, ClientLedgerTRX, VaultsVA, ORGUser } from '../models';
import { create_csv_file, create_csv_file_1, create_pdf_file } from '../utils/csvexport';
import { isOrgAdmin, isOrgCustomer, isSuperAdmin, objectId } from '../utils/library';
import { organizationCustomerPermisionId, organizationUserPermisionId } from '../config/status';
import { ObjectId } from 'mongoose';
import { use } from 'chai';
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'; // for handling UTC times  
import timezone from 'dayjs/plugin/timezone'; // for handling time zone
import advancedFormat from 'dayjs/plugin/advancedFormat';
import { Country, State, City } from 'country-state-city'
// Extend dayjs with the necessary plugins  
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);

type queryType = {
  bankDetail: string;
  credit: string;
  debit: string;
  runningBalance: string;
  trxDesp1: string;
  trxDesp2: string;
  transaction_reference: string;
  customer_reference: string;
  typeof_transaction: string;
  dateFrom: string | null | undefined;
  dateTo: string | null | undefined;
  valueDateFrom: string | null | undefined;
  valueDateTo: string | null | undefined;
  va_accountid: string
  org_userid: string
  sn: string
  transactionId: any,
  exceptcom?: boolean,
  invoice?: string
}

type queryCommissionType = {
  dateFrom: string | null | undefined;
  dateTo: string | null | undefined;
  typeof_transaction: string;
  accountNumber: string;
  name: string;
  transactionId: string;
  percentage_fee: string;
  fixed_fee: string;
  total_fee: string;
}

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
const filterByDateWithTimezone = (dateFrom: string, dateTo: string, browsertimezone: string) => {
  console.log(dateFrom, 'dateFrom...')
  console.log(dateTo, 'dateTo...')
  console.log(browsertimezone, 'timezone')
  const zonedTime = (dayjs.utc(dateFrom).tz(browsertimezone)).format();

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

  console.log(fromDate, '111111111')
  console.log(toDate, '22222222')

  return {
    $gte: fromDate,
    $lt: toDate
  };

};

const getBillingFee = (feetype: string, fixed_fee: number, trantype: string, currency: string,) => {
  let percentage = feetype.split('-')[0].trim().match(/[\d.]+/)[0] + '%';
  let fee_type = feetype.split('_')[1].trim() + ' transactions';
  let transactiontype = trantype.includes('OTT') ? 'OTT' : trantype.includes('ITT') ? 'ITT' : trantype;
  let billingFee = `${percentage} + ${fixed_fee} ${currency} for ${fee_type} \n (${transactiontype} transactions)`
  return billingFee
}

export const getStatementClientLedgerByPaginate = async (
  params: PagenationProps,
  user: any,
  query?: queryType,
  status: boolean = false
) => {
  let sort: any = { master_id: -1 };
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
  let match: any = {};
  let ormatch: any = {};

  if (query) {
    if (query.trxDesp2 && query.trxDesp2.length) {
      ormatch['master_id.trxDesp2'] = new RegExp(query.trxDesp2 as string, 'i')
    }

    if (query.transactionId && query.transactionId.length) {
      ormatch['master_id.transactionId'] = new RegExp(query.transactionId as string, 'i')
    }

    if (query.customer_reference && query.customer_reference.length) {
      ormatch['master_id.customer_reference'] = new RegExp(query.customer_reference as string, 'i')
    }

    if (query.transaction_reference && query.transaction_reference.length) {
      ormatch['master_id.transaction_reference'] = new RegExp(query.transaction_reference as string, 'i')
    }

    Object.keys(query).map(
      (key: string) =>
        (match[key] = new RegExp(query[key as keyof queryType] as string, 'i'))
    );
    if (query.dateFrom) {
      delete match.dateFrom;
      delete match.dateTo;
      ormatch["master_id.date"] = filterByDate(query.dateFrom, query.dateTo);
      // ormatch["master_id.date"] = filterByDate(getStandaryUtcTime(query.dateFrom).toISOString(), getStandaryUtcTime(query.dateTo).toISOString());
    }
    // if (query.valueDateFrom) {
    //   delete match.valueDateFrom;
    //   delete match.valueDateTo;
    //   match.valueDate = filterByDate(query.valueDateFrom, query.valueDateTo);
    // }
    delete match.credit;
    delete match.debit;
    delete match.runningBalance;
    delete match.va_accountid;
    delete match.org_userid;
    delete match.trxDesp1;
    delete match.trxDesp2;
    delete match.customer_reference;
    delete match.transaction_reference;
    delete match.filter;
    delete match.typeof_transaction;
    delete match.sn;
    delete match.transactionId;
    delete match.exceptcom;
    delete match.invoice;

    // if (!isNaN(parseInt(query.credit as string))) {
    //   match.credit = {
    //     $gte: parseInt(query.credit as string)
    //   };
    // }
    // if (!isNaN(parseInt(query.debit as string))) {
    //   match.debit = {
    //     $gte: parseInt(query.debit as string)
    //   };
    // }
    // if (!isNaN(parseInt(query.runningBalance as string))) {
    //   match.debit = {
    //     $gte: parseInt(query.runningBalance as string)
    //   };
    // }
    if (query.sn && query.sn.length && !isNaN(parseInt(query.sn))) {
      match.sn = parseInt(query.sn)
    }
    if (query.va_accountid && query.va_accountid.length) {
      match.va_accountid = objectId(query.va_accountid);
    }

    if (query.org_userid && query.org_userid.length) {
      ormatch["va_accountid.org_userid"] = objectId(query.org_userid)
    }

    if (query.exceptcom) {
      match['commission'] = { $ne: 'Remittance Fee' }
    }

    if (user.isOrg) {
      if (isOrgAdmin(user.permissionId._id)) {
        ormatch["va_accountid.org_userid"] = objectId(user._id)
      } else {
        const vaitemlist = await VaultsVA.find({ ['orgusers.' + user._id]: true })
        const ids = []
        for (let i in vaitemlist) {
          ids.push(vaitemlist[i]._id)
        }
        match.va_accountid = { $in: ids };
      }
    }


    if (query.typeof_transaction && query.typeof_transaction.length) {
      if (typeof (query.typeof_transaction) === "string") {
        match.typeof_transactionid = objectId(query.typeof_transaction);
      } else {
        let typeidrows = []
        for (let k in query.typeof_transaction as object) {
          typeidrows.push(objectId(query.typeof_transaction[k]))
        }
        match.typeof_transactionid = {
          $in: typeidrows
        }
      }
    }

    if (query.invoice && query.invoice == 'uploaded') {
      ormatch["master_id.invoice_filename"] = { $ne: undefined }
    } else if (query.invoice && query.invoice === 'pending') {
      ormatch["master_id.invoice_filename"] = undefined
    }
  }

  status ? ormatch["master_id.processedstatus"] = 'processed' : ''

  const rdata = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'organizationbillings',
        localField: 'billing_id',
        foreignField: '_id',
        as: 'billing_id'
      }
    },
    {
      $unwind: {
        path: '$billing_id',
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
        from: 'vaults-va-wallet-histories',
        localField: 'master_id',
        foreignField: 'master_id',
        as: 'balance_history'
      }
    },
    {
      $unwind: {
        path: '$balance_history',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $group: {
        _id: '$_id',
        id: { $first: '$_id' },
        master_id: { $first: '$master_id._id' },
        date: { $first: '$master_id.date' },
        valueDate: { $first: '$master_id.valueDate' },
        remitting_party_name: { $first: '$master_id.remitting_party_name' },
        customer_reference: { $first: '$master_id.customer_reference' },
        transaction_reference: { $first: '$master_id.transaction_reference' },
        customer_uetr: { $first: '$master_id.customer_uetr' },
        transactionId: { $first: '$master_id.transactionId' },
        trxDesp2: { $first: '$master_id.trxDesp2' },
        name: { $first: '$va_accountid.name' },
        accountNumber: { $first: '$va_accountid.accountNumber' },
        orgUserId: { $first: '$va_accountid.org_userid' },
        postfix: { $first: '$postfix' },
        typeoftransaction: { $first: '$typeof_transactionid.typeoftransaction' },
        credit: { $first: '$credit' },
        debit: { $first: '$debit' },
        runningBalance: { $first: '$runningBalance' },
        openingBalance: { $first: '$openingBalance' },
        accountBalance: { $first: '$accountBalance' },
        feetype: { $first: '$feetype' },
        value: { $first: '$value' },
        fixed_fee: { $first: '$fixed_fee' },
        percentage_fee: { $first: '$percentage_fee' },
        total_fee: { $first: '$total_fee' },
        sn: { $first: '$sn' },
        commission: { $first: '$commission' },
        billing_id_name: { $first: '$billing_id.name' },
        processedstatus: { $first: '$master_id.processedstatus' },
        invoice_filename: { $first: '$master_id.invoice_filename' },

      }
    },
    {
      $sort: { master_id: -1 }
    },
    {
      $skip: params.page * params.pageSize
    },
    {
      $limit: params.pageSize
    }
  ])

  const rdata_ = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'organizationbillings',
        localField: 'billing_id',
        foreignField: '_id',
        as: 'billing_id'
      }
    },
    {
      $unwind: {
        path: '$billing_id',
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
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $group: {
        _id: null,
        count: { $sum: 1 }
      }
    }
  ])

  let totalCount = 0;
  if (rdata_.length) {
    totalCount = rdata_[0].count
  }
  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  };
};

export const getStatementClientLedgerCommissionByPaginate = async (
  params: PagenationProps,
  user: any,
  query: queryCommissionType) => {
  let sort: any = { master_id: -1 }
  if (params.sort && params.sort.field) {
    if (params.sort.sort == 'asc') {
      sort = { [params.sort.field]: 1 }
    } else {
      sort = { [params.sort.field]: -1 };
    }
  }
  let match: any = {}
  let ormatch: any = {}
  match.commission = "Remittance Fee"

  if (query) {
    if (query.accountNumber && Number(query.accountNumber) > 0) {
      ormatch['va_accountid.accountNumber'] = new RegExp(query.accountNumber as string, 'i')
    }

    if (query.name && query.name.length) {
      ormatch['va_accountid.name'] = new RegExp(query.name as string, 'i')
    }

    if (query.transactionId && query.transactionId.length) {
      ormatch['master_id.transactionId'] = new RegExp(query.transactionId as string, 'i')
    }

    if (query.percentage_fee && Number(query.percentage_fee) > 0) {
      match['percentage_fee'] = Number(query.percentage_fee)
    }

    if (query.fixed_fee && Number(query.fixed_fee) > 0) {
      match['fixed_fee'] = Number(query.fixed_fee)
    }

    if (query.total_fee && Number(query.total_fee) > 0) {
      match['total_fee'] = Number(query.total_fee)
    }

    if (query.dateFrom) {
      ormatch["master_id.date"] = filterByDate(query.dateFrom, query.dateTo);
    }

    if (user.isOrg) {
      if (isOrgAdmin(user.permissionId._id)) {
        ormatch["va_accountid.org_userid"] = objectId(user._id)
      } else {
        const vaitemlist = await VaultsVA.find({ ['orgusers.' + user._id]: true })
        const ids = []
        for (let i in vaitemlist) {
          ids.push(vaitemlist[i]._id)
        }
        match.va_accountid = { $in: ids };
      }
    }

    if (query.typeof_transaction && query.typeof_transaction.length) {
      if (typeof (query.typeof_transaction) === "string") {
        match.typeof_transactionid = objectId(query.typeof_transaction);
      } else {
        let typeidrows = []
        for (let k in query.typeof_transaction as object) {
          typeidrows.push(objectId(query.typeof_transaction[k]))
        }
        match.typeof_transactionid = {
          $in: typeidrows
        }
      }
    }
  }

  const rdata = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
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
  ])

  const rdata_ = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $group: {
        _id: null,
        count: { $sum: 1 }
      }
    }
  ])

  let totalCount = 0;
  if (rdata_.length) {
    totalCount = rdata_[0].count
  }
  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  };
}

export const exportAccountClientLedgerBalancehistory = async (flag: string, user: any, query: any, timeZone: string) => {
  let ormatch: any = {}
  let match: any = {}
  if (user.isOrg) {
    ormatch["va_accountid.org_userid"] = objectId(user._id)
  }
  if (query.typeof_transaction && query.typeof_transaction.length) {
    if (typeof (query.typeof_transaction) === "string") {
      match.typeof_transactionid = objectId(query.typeof_transaction);
    } else {
      let typeidrows = []
      for (let k in query.typeof_transaction as object) {
        typeidrows.push(objectId(query.typeof_transaction[k]))
      }
      match.typeof_transactionid = {
        $in: typeidrows
      }
    }
  }
  const statement = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'organizationbillings',
        localField: 'billing_id',
        foreignField: '_id',
        as: 'billing_id'
      }
    },
    {
      $unwind: {
        path: '$billing_id',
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
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
  ])
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Client Ledger Balance History_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Date</th>';
      table += '<th >Value Date</th>';
      table += '<th >remitting_party_name</th>';
      table += '<th >Account Name</th>';
      table += '<th >account number</th>';
      table += '<th >typeof_transaction</th>';
      table += '<th >credit</th>';
      table += '<th >debit</th>';
      table += '<th >runningBalance</th>';
      table += '<th >Own Inward float</th>';
      table += '<th >Billing Scheme</th>';
      table += '<th >customer_reference</th>';
      table += '<th >transaction_reference</th>';
      table += '<th >customer_uetr</th>';
      table += '<th >Transcation Id</th>';
      table += '<th >trxDesp2</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        // table += '<td>' + new Date(row.master_id?.date).toDateString() + '</td>';
        table += '<td>' + (dayjs.utc(row.master_id?.date).tz(timeZone)).format('ddd MMM D YYYY') + '</td>';
        table += '<td>' + (dayjs.utc(row.master_id?.valueDate).tz(timeZone)).format('ddd MMM D YYYY') + '</td>';
        table += '<td>' + row.master_id?.remitting_party_name + '</td>';
        table += '<td>' + row.va_accountid?.name + '</td>';
        table += '<td>' + row.va_accountid?.accountNumber + '</td>';
        table += '<td>' + (row.postfix && row.postfix.length ? row.postfix : row.typeof_transactionid.typeoftransaction) + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.runningBalance + '</td>';
        table += '<td>' + row.feetype + row.value + '</td>';
        table += '<td>' + row.billing_id?.name + '</td>';
        table += '<td>' + row.master_id?.customer_reference + '</td>';
        table += '<td>' + row.master_id?.transaction_reference + '</td>';
        table += '<td>' + row.master_id?.customer_uetr + '</td>';
        table += '<td>' + row.master_id?.transactionId + '</td>';
        table += '<td>' + row.master_id?.trxDesp2 + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          date: 'date',
          valueDate: 'valueDate',
          remitting_party_name: 'remitting_party_name',
          name: 'Account Name',
          accountNumber: 'Account number',
          typeof_transaction: 'typeof_transaction',
          credit: 'credit',
          debit: 'debit',
          runningBalance: 'runningBalance',
          own_inward_float: 'Own Inward float',
          billing_id: 'Billing Scheme',
          customer_reference: 'customer_reference',
          transaction_reference: 'transaction_reference',
          customer_uetr: 'customer_uetr',
          transactionId: 'Transcation Id',
          trxDesp2: 'trxDesp2',
        }
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          date: (dayjs.utc(row.master_id?.date).tz(timeZone)).format('YYYY-MM-DD'),
          valueDate: (dayjs.utc(row.master_id?.valueDate).tz(timeZone)).format('YYYY-MM-DD'),
          remitting_party_name: row.master_id?.remitting_party_name,
          name: row.va_accountid?.name,
          accountNumber: row.va_accountid?.accountNumber,
          typeof_transaction: row.postfix && row.postfix.length ? row.postfix : row.typeof_transactionid?.typeoftransaction,
          credit: row.credit,
          debit: row.debit,
          runningBalance: row.runningBalance,
          own_inward_float: row.feetype + row.value,
          billing_id: row.billing_id?.name,
          customer_reference: row.master_id?.customer_reference,
          transaction_reference: row.master_id?.transaction_reference,
          customer_uetr: row.master_id?.customer_uetr,
          transactionId: row.master_id?.transactionId,
          trxDesp2: row.master_id?.trxDesp2,
        });
      }
      filename = `Client Ledger Balance History_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const exportAccountClientLedgerCommission = async (va_id: string, dateFrom: any, dateTo: any, timeZone: string, type: string, user: any) => {
  let ormatch: any = {}
  let match: any = {}
  match.commission = "Remittance Fee"
  match.va_accountid = objectId(va_id)
  if (dateFrom) {
    ormatch["master_id.date"] = filterByDateWithTimezone(dateFrom, dateTo, timeZone);
  }
  // if (user.isOrg) {
  //   ormatch["va_accountid.org_userid"] = objectId(user._id)
  // }
  const statement = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'organizationbillings',
        localField: 'billing_id',
        foreignField: '_id',
        as: 'billing_id'
      }
    },
    {
      $unwind: {
        path: '$billing_id',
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
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'currencylists',
        localField: 'va_accountid.currency',
        foreignField: '_id',
        as: 'currency'
      }
    },
    {
      $lookup: {
        from: 'bank_providers',
        localField: 'va_accountid.bankpd_id',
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
      $unwind: {
        path: '$currency',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $sort: { sn: -1 }
    }
  ])

  if (statement.length == 0) {
    return false
  }

  let org_user: any = null
  if (isOrgCustomer(user.permissionId._id)) {
    console.log('-----------------------')
    org_user = await ORGUser.findById(user._id)
  } else {
    if (statement[0].va_accountid.orgusers) {
      console.log('exist......................')
      for (let i in statement[0].va_accountid.orgusers) {
        org_user = await ORGUser.findOne({ _id: i, isDelete: false, permissionId: { $in: [objectId(organizationUserPermisionId), objectId(organizationCustomerPermisionId)] } })
        if (org_user) {
          break;
        }
      }
    }
  }
  if (!org_user) {
    org_user = await ORGUser.findOne({ _id: statement[0].va_accountid.org_userid })
  }

  // console.log(statement[0], '-- data --')

  let filename = '';
  switch (type) {
    case 'PDF':
      filename = `${statement[0].va_accountid?.accountNumber} - ${statement[0].va_accountid?.name}_TransCommStmt_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table style='width:100%;word-break:break-word;font-size:10px; margin-bottom: 20px;border-collapse: collapse; border-color: #1E90FF''>";
      table += '<tr>';
      table += '<th colspan="3" style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; font-weight: bold; font-size: 25px;">Transaction Commission Breakdown Statement</th>';
      table += '</tr>';
      table += '<tr>';
      table += `<th style="width: 35%; background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; font-weight: bold; font-size: 10px;">Invoice NO: <span style="font-size: 8px">${(dayjs.utc(new Date()).tz(timeZone)).format('YYYYMMDDHHmmss')}</span></th>`;
      table += '<th style="width: 35%; background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; font-size: 10px">Period: ' + (dayjs.utc(dateFrom).tz(timeZone)).format('MMM Do, YYYY') + ' ~ ' + (dayjs.utc(dateTo).tz(timeZone)).format('MMM Do, YYYY') + '</th>';
      table += '<th style="width: 30%; background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; font-size: 10px">Total Commission: $' + (statement.reduce((acc: number, row: any) => acc + row.total_fee, 0)).toFixed(2) + '</th>';
      table += '</tr>';

      table += `<table style='width:100%; font-size:9px; margin-bottom: 20px;'>
                <tbody style="border: 1px solid black; border-radius: 5px;">
                    <tr>
                        <td rowspan="8" style="padding: 5px; width: 30%;"><img src='http://localhost:3001/1732543403626.png'
                                width='150' height='60' alt='logo' /></td>
                        <td style="padding: 5px; width: 35%; font-size: 12px; font-weight: bold;">From:</td>
                        <td style="padding: 5px; width: 35%; font-size: 12px; font-weight: bold;">Bill To:</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">PT REHYAN PUTRA MANDIRI</td>
                        <td style="padding: 2px;">${statement[0].va_accountid?.accountNumber} - ${statement[0].va_accountid?.name}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">JI, Saryo No. 3, RT 02 RW 01</td>
                        <td style="padding: 2px;">${org_user.door_building_num}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">Desa Bojong Tengah, Kecamatan</td>
                        <td style="padding: 2px;">${org_user.address1}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">Pusakajaya, Kabupaten Subang</td>
                        <td style="padding: 2px;">${org_user.address2}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">West Java, Indonesia, 41255</td>
                        <td style="padding: 2px;">${Country.getCountryByCode(org_user.country_code).name}, ${org_user.postal_code}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">hello@remitpro.id</td>
                        <td style="padding: 2px;">${org_user.email}</td>
                    </tr>
                    <tr>
                        <td style="padding: 2px;">+62811-3503-940</td>
                        <td style="padding: 2px;">${org_user.mobilenumber}</td>
                    </tr>
                    ${org_user.registnumber ?
          `<tr><td colspan="2"></td><td style="padding: 2px;">Tax Registration Number: ${org_user.registnumber}</td></tr>`
          : ''}
                </tbody>
            </table>`

      table += `<div style=" padding: 10px; margin-bottom: 20px;">
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Account Number:  </span>   ${statement[0].va_accountid.accountNumber}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Account Name:  </span> ${statement[0].va_accountid?.name}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Currency:  </span> ${statement[0].currency?.currency}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Bank Name: </span>${statement[0].bankpd_id?.bank_name}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Branch Name: </span>${statement[0].bankpd_id?.branch}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Swift Code: </span>${statement[0].bankpd_id?.swift_code}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Bank Address: </span>${statement[0].bankpd_id?.bank_address}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Correspondent Bank: </span>${statement[0].bankpd_id?.correspondent_bank}</p>
            <p style="font-size: 9px;"><span style="font-weight: bold; font-size: 10px;">Correspondent Swift Address: </span>${statement[0].bankpd_id?.correspondent_swift}</p>
        </div>`

      table += "<table style='width:100%;word-break:break-word;font-size:10px; border-collapse: collapse; border-color: #1E90FF'>";
      table += '<tr>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; width: 9%">Date</th>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; ">Transaction Type</th>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; ">Transaction ID</th>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; ">Billing Fee</th>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px 8px; border:1px solid #1E90FF; ">Percentage Fee</th>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; ">Fixed Fee</th>';
      table += '<th style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; ">Total Fee</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF">' + (dayjs.utc(row.master_id?.date).tz(timeZone)).format('DD-MM-YYYY') + '</td>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF">' + row.typeof_transactionid?.typeoftransaction + '</td>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF">' + row.master_id?.transactionId + '</td>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF; white-space: pre;">' + getBillingFee(row.feetype, row.fixed_fee, row.typeof_transactionid?.typeoftransaction, row.currency?.currency) + '</td>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF">' + Number(row.percentage_fee).toFixed(2) + '</td>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF">' + Number(row.fixed_fee).toFixed(2) + '</td>';
        table += '<td style="padding: 8px 3px; border:1px solid #1E90FF">' + Number(row.total_fee).toFixed(2) + '</td>';
        table += '</tr>';
      });
      table += '<tr>';
      table += '<td colspan="4" style="padding: 8px 3px; border:1px solid #1E90FF; text-align: center">Total: </td>';
      table += '<td style="padding: 8px 3px; border:1px solid #1E90FF;">' + Number(statement.reduce((acc: number, row: any) => acc + row.percentage_fee, 0)).toFixed(2) + '</td>';
      table += '<td style="padding: 8px 3px; border:1px solid #1E90FF;">' + Number(statement.reduce((acc: number, row: any) => acc + row.fixed_fee, 0)).toFixed(2) + '</td>';
      table += '<td style="padding: 8px 3px; border:1px solid #1E90FF;">' + Number(statement.reduce((acc: number, row: any) => acc + row.total_fee, 0)).toFixed(2) + '</td>';
      table += '</tr>';
      table += '<tr>';
      table += '<td colspan="8" style="background: #1E90FF; color: white; padding: 10px; border:1px solid #1E90FF; text-align: right;">Total Commission: $' + Number(statement.reduce((acc: number, row: any) => acc + row.total_fee, 0)).toFixed(2) + '</td>';
      table += '</tr>';
      table += '</table>';
      table += '<p style="text-align: right; font-size: 12px; font-weight: bold; color: #1E90FF; text-decoration: underline; margin-top: 20px"> Printed On : ' + (dayjs.utc(new Date()).tz(timeZone)).format('YYYY-MM-DD HH:mm:ss') + '</p>';
      table += `<p style="text-align: center; font-size: 16px; font-weight: bold; color: rgb(40, 126, 212); margin-top: 50px">We appreciate your business!</p>`;
      table += `<p style="text-align: center; font-size: 14px; font-weight: bold; color:rgb(40, 126, 212);">If you have any questions about this invoice, don't hesitate to reach out to us.</p>`;
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      filename = `${statement[0].va_accountid?.accountNumber} - ${statement[0].va_accountid?.name}_TransCommStmt_${new Date().valueOf()}.csv`;
      let rows: any = [
        {
          "Date": 'Date',
          "Account Number": 'Account Number',
          "Account Name": 'Account Name',
          "Commissionable Amount": 'Commissionable Amount',
          "Billing % Fee USD": 'Billing % Fee USD',
          "Billing Fixed Fee USD": 'Billing Fixed Fee USD',
          "Commission % USD": 'Commission % USD',
          "Commission Fixed USD": 'Commission Fixed USD',
          "Total Fee": 'Total Fee',
          "Transaction Type": 'Transaction Type',
          "Transaction ID": 'Transaction ID',
        },
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          "Date": (dayjs.utc(row.master_id?.date).tz(timeZone)).format('DD-MM-YYYY'),
          "Account Number": row.va_accountid?.accountNumber,
          "Account Name": row.va_accountid?.name,
          "Commissionable Amount": Number(row.master_id?.credit) == 0 ? (row.master_id?.debit).toFixed(2) : (row.master_id?.credit).toFixed(2),
          "Billing % Fee USD": row.feetype.split('-')[0].trim().match(/[\d.]+/)[0],
          "Billing Fixed Fee USD": row.fixed_fee,
          "Commission % USD": Number(row.percentage_fee).toFixed(2),
          "Commission Fixed USD": row.fixed_fee,
          "Total Fee": Number(row.total_fee).toFixed(2),
          "Transaction Type": row.typeof_transactionid?.typeoftransaction,
          "Transaction ID": row.master_id?.transactionId,
        });
      }
      let rows1: any = [
        { "Period: ": (dayjs.utc(dateFrom).tz(timeZone)).format('MMM Do, YYYY') + ' ~ ' + (dayjs.utc(dateTo).tz(timeZone)).format('MMM Do, YYYY'), "Printed on:": String((dayjs.utc(new Date()).tz(timeZone)).format('YYYY-MM-DD HH:mm:ss')), "": "" },
      ];
      await create_csv_file_1(rows, rows1, filename);
      break;
  }
  return filename

};
