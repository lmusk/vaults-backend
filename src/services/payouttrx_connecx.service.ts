import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { IUser, Payouttrx_Connecx, PayService } from '../models';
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
        'updatedAt',
        query?.updatedAt.start,
        query?.updatedAt.end
      ) ?? {};
    
    const createdAt =
      makingDateQuery(
        'createdAt',
        query?.createdAt.start,
        query?.createdAt.end
      ) ?? {};

    const sending_amount = query?.sending_amount ? {'sending_amount' : parseFloat(query?.sending_amount)} : {}
    match = { ...match, ...checkedAt, ...createdAt, ...sending_amount };
  }

  const payouttrx_connecxs = await Payouttrx_Connecx.aggregate([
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
  const totalCount = await Payouttrx_Connecx.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: payouttrx_connecxs,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const create = async (params: any): Promise<any | false> => {
  try {
    Payouttrx_Connecx.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const edit = async (params: any): Promise<any | false> => {
  try {
    await Payouttrx_Connecx.findByIdAndUpdate(params._id, params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const del = async (_id: string): Promise<any | false> => {
  try {
    await Payouttrx_Connecx.deleteOne({ _id });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const getConnecx_pspNames_s = async () => {
  return await PayService.find(
    { name: { $regex: 'connecx', $options: 'i' }, currencyType: { $ne: '' } },
    'name integrationType currencyType'
  );
};

export const DownloadTemplate = async () => {
  let rows: any = [
    {
      merchantClientID: 'Merchant Id',
      'Beneficiary Name': 'Beneficiary Name',
      'Beneficiary Bank': 'Beneficiary Bank',
      'Beneficiary a/c No': 'Beneficiary a/c No',
      'Beneficiary Bank Branch': 'Beneficiary Bank Branch',
      'Beneficiary IFSC Code': 'Beneficiary IFSC Code',
      Amount: 'Amount',
      'Merchant Reference Number': 'Merchant Reference Number'
    }
  ];

  let filename = `FT_Bulk_Upload_Template_${new Date().valueOf()}.csv`;
  await create_csv_file(rows, filename);
  return filename;
};

export const exportData = async (flag: string, user: any) => {
  if (!isSuperAdmin(user.permissionId._id)) return false;
  let statement = await Payouttrx_Connecx.find();

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Payouttrx_Connecx${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >PSP Name</th>';
      table += '<th >Transaction ID</th>';
      table += '<th >Account Number</th>';
      table += '<th >First Name</th>';
      table += '<th >Last Name</th>';
      table += '<th >Email</th>';
      table += '<th >Phone Number</th>';
      table += '<th >Sending Amount</th>';
      table += '<th >Bank code</th>';
      table += '<th >Recipient Account Number</th>';
      table += '<th >Status</th>';
      table += '<th >Created At</th>';
      table += '<th >Request IP</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.pspName + '</td>';
        table += '<td>' + row.txnId + '</td>';
        table += '<td>' + row.accountNumber + '</td>';
        table += '<td>' + row.firstName + '</td>';
        table += '<td>' + row.lastName + '</td>';
        table += '<td>' + row.email + '</td>';
        table += '<td>' + row.phoneNumber + '</td>';
        table += '<td>' + row.sending_amount + '</td>';
        table += '<td>' + row.bankCode + '</td>';
        table += '<td>' + row.recipientAccountNumber + '</td>';
        table += '<td>' + row.status + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '<td>' + row.request_ip + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          pspName: 'PSP Name',
          transaction_id: 'Transaction ID',
          accountNumber: 'Account Number',
          firstName: 'First Name',
          lastName: 'Last Name',
          email: 'Email',
          phoneNumber: 'Phone Number',
          sendingAmount: 'Sending Amount',
          bank_code: 'Bank Code',
          recipientAccountNumber: 'Recipient Account Number',
          status: 'Status',
          createdAt: 'Created At',
          request_ip: 'Request IP'
        }
      ];
      for (let i in statement) {
        rows.push({
          pspName: statement[i].pspName,
          transaction_id: statement[i].txnId,
          accountNumber: statement[i].accountNumber,
          firstName: statement[i].firstName,
          lastName: statement[i].lastName,
          email: statement[i].email,
          phoneNumber: statement[i].phoneNumber,
          sendingAmount: statement[i].sending_amount,
          bank_code: statement[i].bankCode,
          recipientAccountNumber: statement[i].recipientAccountNumber,
          status: statement[i].status,
          createdAt: statement[i].createdAt,
          request_ip: statement[i].request_ip,
        });
      }
      filename = `PayouttrxConnecx${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
