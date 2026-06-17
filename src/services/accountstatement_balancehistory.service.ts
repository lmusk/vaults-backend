import { PagenationProps } from 'index';
import { IUser, VaultsVaWalletHistory, IVaultsVAWalletHistory, VaultsVaWallet, AccountstatementMaster, ClientLedgerTRX } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { getUniqueDigit, isSuperAdmin, objectId } from '../utils/library';
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'; // for handling UTC times  
import timezone from 'dayjs/plugin/timezone'; // for handling time zone
import advancedFormat from 'dayjs/plugin/advancedFormat';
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
  // clientVANumber: string;
  // uetrReference: string;
  typeof_transaction: string;
  dateFrom: string | null | undefined;
  dateTo: string | null | undefined;
  valueDateFrom: string | null | undefined;
  valueDateTo: string | null | undefined;
  va_accountid: string
  org_userid: string
  transaction_reference: string
  customer_reference: string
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

export const clearService = async () => {
  // await VaultsVaWalletHistory.deleteMany();
  // await VaultsVaWallet.deleteMany();
  // await AccountstatementMaster.deleteMany();
  // await ClientLedgerTRX.deleteMany();
  // return "cleared successfully";
}

export const migsetService = async () => {
  const list = await ClientLedgerTRX.find().sort({ createdAt: 1 })
  for (let i in list) {
    console.log(i)
    console.log(list[i])
    await ClientLedgerTRX.findOneAndUpdate({ _id: list[i]._id }, { sn: i })
  }

  const list_ = await AccountstatementMaster.find().sort({ createdAt: 1 })
  for (let i in list_) {
    await AccountstatementMaster.findOneAndUpdate({ _id: list_[i]._id }, { no: i })
  }
  return { msg: "updated successfully" };
}

export const getStatementBalancehistoryByPaginate = async (
  params: PagenationProps,
  user: any,
  query?: queryType,
) => {

  let sort: any = {
    valueDate: -1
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
  let match: any = {};
  let ormatch: any = {
  };

  if (query) {
    Object.keys(query).map(
      (key: string) =>
        (match[key] = new RegExp(query[key as keyof queryType] as string, 'i'))
    );
    if (query.dateFrom) {
      delete match.dateFrom;
      delete match.dateTo;
      // match.date = filterByDate(query.dateFrom, query.dateTo);
      ormatch["master_id.date"] = filterByDate(query.dateFrom, query.dateTo)
    }

    delete match.credit;
    delete match.debit;
    delete match.runningBalance;
    delete match.va_accountid;
    delete match.org_userid;
    delete match.filter;
    delete match.typeof_transaction;
    delete match.trxDesp1;
    delete match.trxDesp2;
    delete match.customer_reference;
    delete match.transaction_reference;

    ormatch["master_id.customer_reference"] = new RegExp(query['customer_reference'] as string, 'i')
    ormatch["master_id.transaction_reference"] = new RegExp(query['transaction_reference'] as string, 'i')

    if (query.va_accountid && query.va_accountid.length) {
      match.va_accountid = objectId(query.va_accountid);
    }

    if (query.typeof_transaction && query.typeof_transaction.length) {
      match.typeof_transactionid = objectId(query.typeof_transaction);
    }


    if (query.org_userid && query.org_userid.length) {
      ormatch["va_accountid.org_userid"] = objectId(query.org_userid)

    }
    if (user.isOrg) {
      ormatch["va_accountid.org_userid"] = objectId(user._id)
    }
  }
  let params_ = {
    page: 0,
    pageSize: 10
  };
  let totalCount = 0;
  const total_ = await VaultsVaWalletHistory.aggregate([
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
  if (total_ && total_.length) {
    totalCount = total_[0].count
  }
  if (totalCount < params.page * params.pageSize) {
    params_ = {
      page: 0,
      pageSize: 10
    };
  } else {
    params_ = params;
  }
  const rdata = await VaultsVaWalletHistory.aggregate([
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
        _id: '$_id',
        id: { $first: '$_id' },
        date: { $first: '$master_id.date' },
        valueDate: { $first: '$master_id.valueDate' },
        remitting_party_name: { $first: '$master_id.remitting_party_name' },
        customer_reference: { $first: '$master_id.customer_reference' },
        transaction_reference: { $first: '$master_id.transaction_reference' },
        customer_uetr: { $first: '$master_id.customer_uetr' },
        transactionId: { $first: '$master_id.transactionId' },
        name: { $first: '$va_accountid.name' },
        accountNumber: { $first: '$va_accountid.accountNumber' },
        postfix: { $first: '$postfix' },
        typeoftransaction: { $first: '$typeof_transactionid.typeoftransaction' },
        credit: { $first: '$credit' },
        debit: { $first: '$debit' },
        runningBalance: { $first: '$runningBalance' },
        feetype: { $first: '$feetype' },
        value: { $first: '$value' },
        billing_id_name: { $first: '$billing_id.name' },
        accountbalance: { $first: '$accountBalance' },
        master_id: { $first: '$master_id._id' },
      }
    },
    {
      $sort: sort
    },
    {
      $skip: params_.page * params_.pageSize
    },
    {
      $limit: params_.pageSize
    }
  ])
  return {
    data: rdata,
    page: params_.page,
    limit: params_.pageSize,
    totalPages: totalCount / params_.pageSize,
    totalCount: totalCount
  };
};

export const updateAccountBalanceManual = async (master_id: any, accountbalance: number) => {
  return await VaultsVaWalletHistory.updateMany({ master_id }, { accountbalance })
}

export const exportAccountstBalancehistory = async (flag: string, timeZone: string) => {
  // const statement = await VaultsVaWalletHistory.find()
  //   .populate("billing_id")
  //   .populate("org_userid")
  //   .populate("master_id")
  //   .populate("va_accountid")
  //   .populate("typeof_transactionid")

  const statement = await VaultsVaWalletHistory.aggregate([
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
        from: 'vaults-va-wallets',
        localField: 'va_accountid._id',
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
    }
  ])

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `BalanceHistory_${new Date().valueOf()}.pdf`;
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
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + (dayjs.utc(row.master_id?.date).tz(timeZone)).format('ddd MMM D YYYY') + '</td>';
        table += '<td>' + (dayjs.utc(row.master_id?.valueDate).tz(timeZone)).format('ddd MMM D YYYY') + '</td>';
        table += '<td>' + row.master_id?.remitting_party_name + '</td>';
        table += '<td>' + row.va_accountid?.name + '</td>';
        table += '<td>' + row.va_accountid?.accountNumber + '</td>';
        table += '<td>' + row.postfix && row.postfix.length ? row.postfix : row.typeof_transactionid?.typeoftransaction + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.runningBalance + '</td>';
        table += '<td>' + row.feetype + row.value + '</td>';
        table += '<td>' + row.billing_id?.name + '</td>';
        table += '<td>' + row.master_id?.customer_reference + '</td>';
        table += '<td>' + row.master_id?.transaction_reference + '</td>';
        table += '<td>' + row.master_id?.customer_uetr + '</td>';
        table += '<td>' + row.master_id?.transactionId + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          date: 'Date',
          valueDate: 'ValueDate',
          remitting_party_name: 'Remitting Party Name',
          name: 'Account Name',
          accountNumber: 'Account number',
          typeof_transaction: 'Typeof_Transaction',
          credit: 'Credit',
          debit: 'Debit',
          runningBalance: 'RunningBalance',
          accountBalance: 'Account balance',
          own_inward_float: 'Own Inward float',
          billing_id: 'Billing Scheme',
          customer_reference: 'Customer Reference',
          transaction_reference: 'Transaction Reference',
          customer_uetr: 'Customer_uetr',
          transactionId: 'Transcation Id',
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
          accountBalance: row.wallet?.balance,
          own_inward_float: row.feetype + row.value,
          billing_id: row.billing_id?.name,
          customer_reference: row.master_id?.customer_reference,
          transaction_reference: row.master_id?.transaction_reference,
          customer_uetr: row.master_id?.customer_uetr,
          transactionId: row.master_id?.transactionId,
        });
      }
      filename = `BalanceHistory_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
