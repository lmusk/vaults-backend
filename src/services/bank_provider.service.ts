import { PagenationProps } from 'index';
import { IUser, BankProvider, IBankProvider } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';
import { Types } from 'mongoose';

type queryType = {
  createdAt: {
    start: null | string;
    end: null | string;
  };
  provider_name: string
  currency: string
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

export const getBankProviderByPaginate = async (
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
      provider_name: new RegExp(query.provider_name, 'i'),
    };
    // createdAt = makingDateQuery(
    //     'createdAt',
    //     query.createdAt?.start,
    //     query.createdAt?.end
    //   ) ?? {};
    //   filter = {...filter,...createdAt };
      if (query.currency) {
        filter.currency = new Types.ObjectId(query.currency);
      }
  }
  return await BankProvider.paginate(filter, {
    page: params.page,
    limit: params.pageSize,
    sortBy: 'createdAt:asc',
    populate: 'currency'
  })
};

export const exportBankProvider = async (flag: string) => {
  const statement = await BankProvider.find();
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `BankProvider_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Name</th>';
      table += '<th >description</th>';
      table += '<th >return_url</th>';
      table += '<th >callback_url</th>';
      table += '<th >Created At</th>';
      table += '<th >Updated At</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.name + '</td>';
        table += '<td>' + row.description + '</td>';
        table += '<td>' + row.return_url + '</td>';
        table += '<td>' + row.callback_url + '</td>';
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
          name: 'Name',
          description: 'description',
          return_url: 'return_url',
          callback_url: 'callback_url',
          createdAt: 'Created At',
          updatedAt: 'Updated At',
        }
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          name: row.name,
          description: row.description,
          return_url: row.return_url,
          callback_url: row.callback_url,
          createdAt: row?.createdAt,
          updatedAt: row?.updatedAt,
        });
      }
      filename = `BankProvider_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const createBankprovider = async (params: Partial<IBankProvider>) => {
  return await BankProvider.create(params);
};

export const updateBankprovider = (
  param: Partial<IBankProvider>
): Promise<IBankProvider> => {
  return BankProvider.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteBankprovider = async (id: string) => {
  return await BankProvider.findByIdAndDelete(id);
}; 

export const getBankProviderList = async () => {
  return await BankProvider.find();
};
