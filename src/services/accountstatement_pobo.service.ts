import { PagenationProps } from 'index';
import { AccountStatementPOBO, IAccountstPOBO, IUser } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';
import { Types } from 'mongoose';

type queryType = {
  request_user: Types.ObjectId | string
  createdAt: {
    start: null | string;
    end: null | string;
  };
  from :Types.ObjectId | string
  to: Types.ObjectId | string
  currency: Types.ObjectId | string
  amount: number
  purpose_transfer: string
  uetr_reference_id: string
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

export const getAccountstpoboByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: queryType,
) => {

  let filter: any = {
    amount: {$gte: query.amount},
    status: new RegExp(query.status, 'i'),
    purpose_transfer: new RegExp(query.purpose_transfer, 'i'),
    uetr_reference_id: new RegExp(query.uetr_reference_id, 'i'),
  };
  let createdAt;

  if (!isSuperAdmin(user.permissionId._id)) {
    // user_id = user._id;
    filter.request_user = user._id
  }

  if (query) {
    createdAt = makingDateQuery(
        'createdAt',
        query.createdAt?.start,
        query.createdAt?.end
      ) ?? {};
      filter = {...filter,...createdAt };
    if (query.from) {
      filter.from = new Types.ObjectId(query.from);
    }
    if (query.to) {
      filter.to = new Types.ObjectId(query.to);
    }  
    if (query.currency) {
      filter.currency = new Types.ObjectId(query.currency);
    }
  }

  return await AccountStatementPOBO.paginate(filter, {
    page: params.page,
    limit: params.pageSize,
    sortBy: 'createdAt:asc',
    populate: 'currency,request_user,approval_user,to,from'
  })
};

export const exportAccountstpobo = async (flag: string) => {
  const statement = await AccountStatementPOBO.find().populate("currency").populate("request_user").populate("approval_user").populate("from").populate("to");
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `AccountstatementPOBO_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Requested By</th>';
      table += '<th >FROM</th>';
      table += '<th >TO</th>';
      table += '<th >Amount</th>';
      table += '<th >Currency</th>';
      table += '<th >Purpose of Transfer / Additional Notes</th>';
      table += '<th >UETR / Reference ID</th>';
      table += '<th >status</th>';
      table += '<th >Approved By</th>';
      table += '<th >Request Created At</th>';
      table += '<th >Updated At</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.request_user?.email + '</td>';
        table += '<td>' + row.from?.accountNumber + '</td>';
        table += '<td>' + row.to?.account_number + '</td>';
        table += '<td>' + row.amount + '</td>';
        table += '<td>' + row.currency?.currency + '</td>';
        table += '<td>' + row.purpose_transfer + '</td>';
        table += '<td>' + row.uetr_reference_id + '</td>';
        table += '<td>' + row.status + '</td>';
        table += '<td>' + row.approval_user?.email + '</td>';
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
          request_user: 'Requested By',
          from: 'FROM',
          to: 'TO',
          amount: 'Amount',
          currency: 'Currency',
          purpose_transfer: 'Purpose of Transfer / Additional Notes',
          uetr_reference_id: 'UETR / Reference ID',
          status: 'status',
          approval_user: 'Approved By',
          createdAt: 'Request Created At',
          updatedAt: 'Updated At',
        }
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          request_user: row.request_user?.email,
          from: row.from?.accountNumber,
          to: row.to?.account_number,
          amount: row.amount,
          currency: row.currency?.currency,
          purpose_transfer: row.purpose_transfer,
          uetr_reference_id: row.uetr_reference_id,
          status: row.status,
          approval_user: row.approval_user?.email,
          createdAt: row?.createdAt,
          updatedAt: row?.updatedAt,
        });
      }
      filename = `AccountstatementPOBO_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const createAccountstpobo = async (params: Partial<IAccountstPOBO>) => {
  return await AccountStatementPOBO.create(params);
};

export const updateAccountstpobo = (
  param: Partial<IAccountstPOBO>
): Promise<IAccountstPOBO> => {
  return AccountStatementPOBO.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteAccountstpobo = async (id: string) => {
  return await AccountStatementPOBO.findByIdAndDelete(id);
}; 

export const uplaodAccountstpobo = async ({modelKeyName, id, image}:{modelKeyName:string, id:string, image:string}) => {
  const item:any = await AccountStatementPOBO.findById(id);
  if (item && image.length) {
    const document = {...item?._doc?.document, [modelKeyName]:image}
    const up = await AccountStatementPOBO.findOneAndUpdate({_id: id}, {document}, {new: true});
    return true
  } else {
    return false
  }
}; 
