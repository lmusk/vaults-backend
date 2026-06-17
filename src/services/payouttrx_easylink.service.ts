import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { IUser, Payouttrx_easylink, PayouttrxDigit9, PayService } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';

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

    const sendingAmount = query?.sendingAmount ? { 'transaction.destination_amount': parseFloat(query?.sendingAmount) } : {}
    const bank_iso_code = query?.swift_code ? { 'destination.swift_code': query?.swift_code } : {}
    match = { ...match, ...checkedAt, ...createdAt, ...sendingAmount, ...bank_iso_code };
  }

  delete match.sendingAmount
  delete match.swift_code
  const payouts = await Payouttrx_easylink.aggregate([
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $lookup: {
        from: 'vaults-vas', // The collection you're joining (currencylist)
        localField: 'vaultsVA', // The field in PayouttrxDigit9 that holds the reference (currency)
        foreignField: '_id', // The field in currencylist that matches (assuming it's _id)
        as: 'vaultsVA' // The field name to store the joined data
      }
    },
    {
      $unwind: {
        path: '$vaultsVA',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $limit: limit // Limit the number of documents for pagination
    },
  ]);
  const totalCount = await Payouttrx_easylink.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: payouts,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const create = async (params: any): Promise<any | false> => {
  try {
    Payouttrx_easylink.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const edit = async (params: any): Promise<any | false> => {
  try {
    await Payouttrx_easylink.findByIdAndUpdate(params._id, params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const del = async (_id: string): Promise<any | false> => {
  try {
    await Payouttrx_easylink.deleteOne({ _id });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const getPSPnamesEasylink_s = async () => {
  return await PayService.find(
    { name: { $regex: 'easylink', $options: 'i' }, currencyType: { $ne: '' } },
    'name currencyType'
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
  let statement = await PayouttrxDigit9.find().populate('senderCustomer');

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `PayouttrxDigit9${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >PSP Name</th>';
      table += '<th >Transaction Ref Number</th>';
      table += '<th >Sender Email</th>';
      table += '<th >Receiver Name</th>';
      table += '<th >Sending Amount</th>';
      table += '<th >Bank ISO Code</th>';
      table += '<th >IBAN Code</th>';
      table += '<th >Status</th>';
      table += '<th >Sub Status</th>';
      table += '<th >Created At</th>';
      table += '<th >Expire Date (GTM)</th>';
      table += '<th >Request IP</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.pspName + '</td>';
        table += '<td>' + row.transaction_ref_number + '</td>';
        table += '<td>' + row.senderCustomer.email + '</td>';
        table += '<td>' + row.receiver_name + '</td>';
        table += '<td>' + row.sendingAmount + '</td>';
        table += '<td>' + row.bank_iso_code + '</td>';
        table += '<td>' + row.bank_iban + '</td>';
        table += '<td>' + row.status + '</td>';
        table += '<td>' + row.substatus + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '<td>' + row.expires_at_gmt + '</td>';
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
          transaction_ref_number: 'Transaction Ref Number',
          senderCustomer: 'Sender Email',
          receiver_name: 'Receiver Name',
          sendingAmount: 'Sending Amount',
          bank_iso_code: 'Bank ISO Code',
          bank_iban: 'IBAN Code',
          status: 'Status',
          substatus: 'Sub Status',
          createdAt: 'Created At',
          expires_at_gmt: 'Expire Date (GTM)',
          request_ip: 'Request IP',
        }
      ];
      for (let i in statement) {
        rows.push({
          pspName: statement[i].pspName,
          transaction_ref_number: statement[i].transaction_ref_number,
          senderCustomer: statement[i].senderCustomer.email,
          receiver_name: statement[i].receiver_name,
          sendingAmount: statement[i].sendingAmount,
          bank_iso_code: statement[i].bank_iso_code,
          bank_iban: statement[i].bank_iban,
          status: statement[i].status,
          substatus: statement[i].substatus,
          createdAt: statement[i].createdAt,
          expires_at_gmt: statement[i].expires_at_gmt,
          request_ip: statement[i].request_ip,
        });
      }
      filename = `PayouttrxDigit9${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
