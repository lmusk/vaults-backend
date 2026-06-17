import { PagenationProps } from 'index';
import { IUser, AccountstatementFlaggedTRX, IAccountstatementFlaggedTrx } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';
import { Types } from 'mongoose';

type queryType = {
  createdAt: {
    start: null | string;
    end: null | string;
  };
  from :Types.ObjectId | string
  clientLedger: Types.ObjectId | string
  currency: Types.ObjectId | string
  total_amount: number
  status: string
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

export const getStatementFlaggedTrxByPaginate = async (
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
      total_amount: {$gte: query.total_amount},
      status: new RegExp(query.status, 'i'),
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
   
    if (query.currency) {
      filter.currency = new Types.ObjectId(query.currency);
    }

    if (query.clientLedger) {
      filter.clientLedger = new Types.ObjectId(query.clientLedger);
    }
  }

  return await AccountstatementFlaggedTRX.paginate(filter, {
    page: params.page,
    limit: params.pageSize,
    sortBy: 'createdAt:asc',
    populate: 'currency,clientLedger,from'
  })
};

export const exportAccountstFlaggedTrx = async (flag: string) => {
  const statement = await AccountstatementFlaggedTRX.find().populate("currency").populate("clientLedger").populate("from");
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Accountstatement_Flagged_Transaction_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >UETR / Reference ID</th>';
      table += '<th >Client Name</th>';
      table += '<th >Client VA</th>';
      table += '<th >Total Amount</th>';
      table += '<th >Currency</th>';
      table += '<th >status</th>';
      table += '<th >Created At</th>';
      table += '<th >Updated At</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.clientLedger?.uetrReference + '</td>';
        table += '<td>' + row.from?.name + '</td>';
        table += '<td>' + row.from?.accountNumber + '</td>';
        table += '<td>' + row.total_amount + '</td>';
        table += '<td>' + row.currency?.currency + '</td>';
        table += '<td>' + row.status + '</td>';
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
          uetrReference: 'UETR / Reference ID',
          name: 'Client Name',
          accountNumber: 'Client VA',
          total_amount: 'Total Amount',
          currency: 'Currency',
          status: 'status',
          createdAt: 'Created At',
          updatedAt: 'Updated At',
        }
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          uetrReference: row.clientLedger?.uetrReference,
          name: row.from?.accountNumber,
          accountNumber: row.from?.accountNumber,
          total_amount: row.total_amount,
          currency: row.currency?.currency,
          status: row.status,
          createdAt: row?.createdAt,
          updatedAt: row?.updatedAt,
        });
      }
      filename = `Accountstatement_Flagged_Transaction_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const createAccountstFlaggedTrx = async (params: Partial<IAccountstatementFlaggedTrx>) => {
  return await AccountstatementFlaggedTRX.create(params);
};

export const updateAccountstFlaggedTrx = (
  param: Partial<IAccountstatementFlaggedTrx>
): Promise<IAccountstatementFlaggedTrx> => {
  return AccountstatementFlaggedTRX.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteAccountstFlaggedTrx = async (id: string) => {
  return await AccountstatementFlaggedTRX.findByIdAndDelete(id);
}; 
