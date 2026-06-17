import { PagenationProps } from 'index';
import { IUser, AccountstatementMasterOfflineDebitTRX, IAccountstatementMasterDebitTrx } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';
import { Types } from 'mongoose';

type queryType = {
  createdAt: {
    start: null | string;
    end: null | string;
  };
  from : Types.ObjectId | string
  exchange_rate: number
  remarks: string
  status: string
  sent: string
  sent_currency: Types.ObjectId | string
  sent_amt: number
}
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

export const getStatementMasterOfflineDebitTrxByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: queryType,
) => {

  let createdAt;
  let filter: any = {}
  if (!isSuperAdmin(user.permissionId._id)) {
    // user_id = user._id;
  }
  
  if (query) {
    filter = {
      sent_amt: {$gte: query.sent_amt},
      exchange_rate: {$gte: query.exchange_rate},
      status: new RegExp(query.status, 'i'),
      sent: new RegExp(query.sent, 'i'),
      remarks: new RegExp(query.remarks, 'i'),
    };
    createdAt = makingDateQuery(
        'createdAt',
        query.createdAt?.start,
        query.createdAt?.end
      ) ?? {};
      filter = {...filter,...createdAt };
    if (query.from) {
      filter.from = new Types.ObjectId(query.from);
    }
   

    if (query.sent_currency) {
      filter.sent_currency = new Types.ObjectId(query.sent_currency);
    }
  }

  return await AccountstatementMasterOfflineDebitTRX.paginate(filter, {
    page: params.page,
    limit: params.pageSize,
    sortBy: 'createdAt:asc',
    populate: 'from,sent_currency'
  })
};

export const exportAccountstMasterOfflineDebitTrx = async (flag: string) => {
  const statement = await AccountstatementMasterOfflineDebitTRX.find().populate("sent_currency").populate("from");
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Debit_Transaction_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Client Name</th>';
      table += '<th >Client VA</th>';
      table += '<th >Exchange Rate</th>';
      table += '<th >remarks</th>';
      table += '<th >status</th>';
      table += '<th >Blockchain wallet or cash</th>';
      table += '<th >Currency</th>';
      table += '<th >Amount</th>';
      table += '<th >Created At</th>';
      table += '<th >Updated At</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.from?.name + '</td>';
        table += '<td>' + row.from?.accountNumber + '</td>';
        table += '<td>' + row.exchange_rate + '</td>';
        table += '<td>' + row.remarks + '</td>';
        table += '<td>' + row.status + '</td>';
        table += '<td>' + row.sent + '</td>';
        table += '<td>' + row.sent_currency?.currency + '</td>';
        table += '<td>' + row.sent_amt + '</td>';
        table += '<td>' + row?.createdAt + '</td>';
        table += '<td>' + row?.updatedAt + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          name: 'Client Name',
          accountNumber: 'Client VA',
          exchange_rate: 'Exchange Rate',
          remarks: 'remarks',
          status: 'status',
          sent: 'Blockchain wallet or cash',
          sent_currency: 'Currency',
          sent_amt: 'Amount',
          createdAt: 'Created At',
          updatedAt: 'Updated At',
        }
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          name: row.from?.accountNumber,
          accountNumber: row.from?.accountNumber,
          exchange_rate: row.exchange_rate,
          remarks: row.remarks,
          status: row.status,
          sent: row.sent,
          sent_currency: row.sent_currency?.currency,
          sent_amt: row.sent_amt,
          createdAt: row?.createdAt,
          updatedAt: row?.updatedAt,
        });
      }
      filename = `Debit_Transaction_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const createAccountstMasterOfflineDebitTrx = async (params: Partial<IAccountstatementMasterDebitTrx>) => {
  return await AccountstatementMasterOfflineDebitTRX.create(params);
};

export const updateAccountstMasterOfflineDebitTrx = (
  param: Partial<IAccountstatementMasterDebitTrx>
): Promise<IAccountstatementMasterDebitTrx> => {
  return AccountstatementMasterOfflineDebitTRX.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteAccountstMasterOfflineDebitTrx = async (id: string) => {
  return await AccountstatementMasterOfflineDebitTRX.findByIdAndDelete(id);
}; 
