import { PagenationProps } from 'index';
import { ICrossBorderBank, CrossBorderBank } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { Types } from 'mongoose';

type queryType = {
  createdAtFrom: Date;
  createdAtTo: Date;
  holder_name: string;
  AccountBalanceReconciliationStatus:string;
  account_number:string;
  bank_address:string;
  bank_name:string;
  currency:string;
  customerType:string;
  swift_code:string;
}

export const getCrossBorderBankByPaginate = async (
  params: PagenationProps,
  query?: queryType,
) => {

  let filter: any = {};
  if (query) {
    Object.keys(query).map((key: keyof queryType) => {
      if (query[key] && key !== 'currency')
        filter[key] = new RegExp(query[key] as string, 'i');
      else if (query[key] && key == 'currency') filter[key] = new Types.ObjectId(query[key]);
    });
    if (query.createdAtFrom) {
      delete filter.createdAtFrom;
      delete filter.createdAtTo;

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

      filter.createdAt = {
        $gte: fromDate,
        $lt: toDate
      };
    }
  }

  const rdata = await CrossBorderBank.aggregate([
    {
      $match: filter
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
      $lookup: {
        from: 'currencylists',
        localField: 'currency',
        foreignField: '_id',
        as: 'currency'
      }
    },
    {
      $unwind:"$currency"
    },
    {
      $sort: {
        order: -1
      }
    },
    {
      $skip: params.page * params.pageSize
    },
    {
      $limit: params.pageSize
    },
  ])
  const totalCount = await CrossBorderBank.countDocuments(filter);
  return {
    data: rdata,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalCount / params.pageSize,
    totalCount: totalCount
  }
};

export const exportCrossBorderBank = async (flag: string) => {
  const statement = await CrossBorderBank.find().populate("currency");
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Cross_border_bank_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Remittance Code</th>';
      table += '<th >Remittance API KEY</th>';
      table += '<th >Remittance Secret KEY</th>';
      table += '<th >Bank Name</th>';
      table += '<th >Bank Address</th>';
      table += '<th >Swift Code</th>';
      table += '<th >Account Country</th>';
      table += '<th >Account Registered Mobile Number</th>';
      table += '<th >Account Holder Name</th>';
      table += '<th >Account Number</th>';
      table += '<th >currency</th>';
      table += '<th >Balance</th>';
      table += '<th >Group</th>';
      table += '<th >Customer Group</th>';
      table += '<th >AccountBalance Reconciliation Status</th>';
      table += '<th >Created At</th>';
      table += '<th >Updated At</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.remittance_code + '</td>';
        table += '<td>' + row.remittance_apikey + '</td>';
        table += '<td>' + row.remittance_secretkey + '</td>';
        table += '<td>' + row.bank_name + '</td>';
        table += '<td>' + row.bank_address + '</td>';
        table += '<td>' + row.swift_code + '</td>';
        table += '<td>' + row.country_code + '</td>';
        table += '<td>' + row.mobilenumber + '</td>';
        table += '<td>' + row.holder_name + '</td>';
        table += '<td>' + row.account_number + '</td>';
        table += '<td>' + row.currency?.currency + '</td>';
        table += '<td>' + row.balance + '</td>';
        table += '<td>' + row.groupType + '</td>';
        table += '<td>' + row.customerType + '</td>';
        table += '<td>' + row.AccountBalanceReconciliationStatus + '</td>';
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
          remittance_code :'Remittance Code',
          remittance_apikey :'Remittance API KEY',
          remittance_secretkey :'Remittance Secret KEY',
          bank_name:'Bank Name',
          bank_address:'Bank Address',
          swift_code:'Swift Code',
          country_code:'Account Country',
          mobilenumber:'Account Registered Mobile Number',
          holder_name:'Account Holder Name',
          account_number:'Account Number',
          currency:'currency',
          balance :'Balance',
          groupType :'Group',
          customerType:'Customer Group',
          AccountBalanceReconciliationStatus:'AccountBalance Reconciliation Status',
          createdAt :'Created At',
          updatedAt:'Updated At',
        }
      ];
      for (let i in statement) {
        let row = statement[i]
        rows.push({
          remittance_code: row.remittance_code,
          remittance_apikey: row.remittance_apikey,
          remittance_secretkey: row.remittance_secretkey,
          bank_name: row.bank_name,
          bank_address: row.bank_address,
          swift_code : row.swift_code,
          country_code : row.country_code,
          mobilenumber : row.mobilenumber,
          holder_name: row.holder_name,
          account_number: row.account_number,
          currency: row.currency?.currency,
          balance: row.balance,
          groupType: row.groupType,
          customerType: row.customerType,
          AccountBalanceReconciliationStatus: row.AccountBalanceReconciliationStatus,
          createdAt: row?.createdAt,
          updatedAt: row?.updatedAt,
        });
      }
      filename = `Cross_border_bank_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const createCrossBorderBank = async (params: Partial<ICrossBorderBank>) => {
  return await CrossBorderBank.create(params);
};

export const updateCrossBorderbank = (
  param: Partial<ICrossBorderBank>
): Promise<ICrossBorderBank> => {
  return CrossBorderBank.findByIdAndUpdate(param._id, param, { new: true });
};

export const deleteCrossBorderbank = async (id: string) => {
  return await CrossBorderBank.findByIdAndDelete(id);
};

export const getCrossBorderbankList = async () => {
  return await CrossBorderBank.find();
};
