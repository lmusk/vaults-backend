import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { IUser, PayService } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';

interface QueryType {
  currencyType: string;
  transferType: string;
  name: string;
  integrationType: string;
  accountID: string;
  APIKey: string;
  SecretKey: string;
  MerchantID: string;
  Webhook: string;
  Tokens: string;
  IPWhitelisting: string;
  APIRequestURL: string;
  APIStatusURL: string;
  APIGetBalanceURL: string;
  APIRefundURL: string;
  CallbackURL: string;
  ReturnURL: string;
  createdAt?: Date;
  _id?: string;
  createdAtFrom?: Date;
  createdAtTo?: Date;
}

export const get_allService = async (): Promise<
  { pspName: string;  integrationType: string; pspType: string; value: string; currency: string }[]
> => {
  return await PayService.aggregate([
    {
      $project: {
        currency: '$sendercurrencyType',
        pspName: '$name',
        pspType: '$transferType',
        integrationType: '$integrationType',
        value: '$_id'
      }
    }
  ]);
};

export const getByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: QueryType
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) return false;
  if (query) {
    Object.keys(query).map((key: keyof QueryType) => {
      if (query[key]) match[key] = new RegExp(query[key] as string, 'i');
    });
    if (query.createdAtFrom) {
      delete match.createdAtFrom;
      delete match.createdAtTo;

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

      match.createdAt = {
        $gte: fromDate,
        $lt: toDate
      };
    }
  }
  const users = await PayService.aggregate([
    {
      $match: match
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);
  const totalCount = await PayService.countDocuments();
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: users,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const create = async (params: any): Promise<any | false> => {
  console.log(params);
  try {
    PayService.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const edit = async (params: any): Promise<any | false> => {
  try {
    await PayService.findByIdAndUpdate(params._id, params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};
export const del = async (_id: string): Promise<any | false> => {
  try {
    await PayService.deleteOne({ _id });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const changeStatus_s = async (_id: string): Promise<any | false> => {
  try {
    let currentDocument = await PayService.findById(_id);
    let curStatus = Boolean(currentDocument.status);

    // Update with the reversed status
    await PayService.findByIdAndUpdate(
      _id,
      { $set: { status: !curStatus } },
      { new: true }
    );
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const exportData = async (flag: string, user: any) => {
  if (!isSuperAdmin(user.permissionId._id)) return false;
  let statement = await PayService.find();

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Payment Service Provider_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >PSP Sender Currency Type</th>';
      table += '<th >PSP Receiver Currency Type</th>';
      table += '<th >PSP Transfer Type</th>';
      table += '<th >PSP Name”</th>';
      table += '<th >PSP Integration Type</th>';
      table += '<th >PSP Account ID</th>';
      table += '<th >PSP API Key</th>';
      table += '<th >PSP Secret Key</th>';
      table += '<th >PSP Merchant ID</th>';
      table += '<th >PSP Webhook</th>';
      table += '<th >PSP Tokens</th>';
      table += '<th >PSP IP Whitelisting</th>';
      table += '<th >PSP API Request URL</th>';
      table += '<th >PSP API Status URL</th>';
      table += '<th >PSP API GetBalance URL</th>';
      table += '<th >PSP API Refund URL</th>';
      table += '<th >PSP Return URL</th>';
      table += '<th >Created At</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.sendercurrencyType + '</td>';
        table += '<td>' + row.receivercurrencyType + '</td>';
        table += '<td>' + row.transferType + '</td>';
        table += '<td>' + row.name + '</td>';
        table += '<td>' + row.integrationType + '</td>';
        table += '<td>' + row.accountID + '</td>';
        table += '<td>' + row.APIKey + '</td>';
        table += '<td>' + row.SecretKey + '</td>';
        table += '<td>' + row.MerchantID + '</td>';
        table += '<td>' + row.Webhook + '</td>';
        table += '<td>' + row.Tokens + '</td>';
        table += '<td>' + row.IPWhitelisting + '</td>';
        table += '<td>' + row.APIRequestURL + '</td>';
        table += '<td>' + row.APIStatusURL + '</td>';
        table += '<td>' + row.APIGetBalanceURL + '</td>';
        table += '<td>' + row.APIRefundURL + '</td>';
        table += '<td>' + row.ReturnURL + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          sendercurrencyType: 'PSP Sender Currency Type',
          receivercurrencyType: 'PSP Receiver Currency Type',
          transferType: 'PSP Transfer Type',
          name: 'PSP Name”',
          integrationType: 'PSP Integration Type',
          accountID: 'PSP Account ID',
          APIKey: 'PSP API Key',
          SecretKey: 'PSP Secret Key',
          MerchantID: 'PSP Merchant ID',
          Webhook: 'PSP Webhook',
          Tokens: 'PSP Tokens',
          IPWhitelisting: 'PSP IP Whitelisting',
          APIRequestURL: 'PSP API Request URL',
          APIStatusURL: 'PSP API Status URL',
          APIGetBalanceURL: 'PSP API GetBalance URL',
          APIRefundURL: 'PSP API Refund URL',
          ReturnURL: 'PSP Return URL',
          createdAt: 'Created At'
        }
      ];
      for (let i in statement) {
        rows.push({
          sendercurrencyType: statement[i].sendercurrencyType,
          receivercurrencyType: statement[i].receivercurrencyType,
          transferType: statement[i].transferType,
          name: statement[i].name,
          integrationType: statement[i].integrationType,
          accountID: statement[i].accountID,
          APIKey: statement[i].APIKey,
          SecretKey: statement[i].SecretKey,
          MerchantID: statement[i].MerchantID,
          Webhook: statement[i].Webhook,
          Tokens: statement[i].Tokens,
          IPWhitelisting: statement[i].IPWhitelisting,
          APIRequestURL: statement[i].APIRequestURL,
          APIStatusURL: statement[i].APIStatusURL,
          APIGetBalanceURL: statement[i].APIGetBalanceURL,
          APIRefundURL: statement[i].APIRefundURL,
          ReturnURL: statement[i].ReturnURL,
          createdAt: statement[i].createdAt
        });
      }
      filename = `Payment Service Provider_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
