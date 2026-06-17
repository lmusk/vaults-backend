import bcrypt from 'bcryptjs';
import httpStatus from 'http-status';
import ApiError from '../utils/apierror';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';

import { BpayInfo, IUser, User } from '../models';
import { sendError } from '../utils';
import { Response } from 'express';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';

interface QueryType {
  email: string
  amountCurType: string
  payMethod: string
  payStatus: string
}

export const getByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: QueryType
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;

  let emailMatch: any = { isDelete: false }
  let otherMatch: any = {}
  if (!isSuperAdmin(user.permissionId._id)) {
    emailMatch = { $or: [{ createdby: user.email }, { email: user.email }] }
  }

  if (query) {
    if (query.email.length > 0) {
      emailMatch['email'] = new RegExp(query.email, 'i');
    }
    delete query.email;
    let matchFlag = true;
    Object.keys(query).findIndex((key: string) => {
      if (!matchFlag) return true;
      if (query[key as keyof QueryType].length > 0)
        matchFlag = false
    })
    if (!matchFlag) {
      Object.keys(query).map((key: string) => otherMatch[`BpayInfo.${key}`] = new RegExp(query[key as keyof QueryType] as string, 'i'))
    }
  }
  const users = await User.aggregate([
    {
      $match: emailMatch
    },
    {
      $lookup: {
        from: 'bpayinfos',   // Name of the `bankAccount` collection in MongoDB
        localField: 'email',  // Field in the `User` model (assumed to reference bankAccount)
        foreignField: 'Bemail',    // Field in the `bankAccount` model
        as: 'BpayInfo'
      }
    },
    {
      $project: {
        username: 1,
        email: 1,
        BpayInfo: 1
      }
    },
    {
      $match: otherMatch
    },
    {
      $sort: {
        "BpayInfo.createdAt": -1
      }
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);

  const totalCount = await User.countDocuments(emailMatch);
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

export const create = async (params: any, res: Response): Promise<any | false> => {
  try {
    let result = await BpayInfo.findOne({ Bemail: params.email });
    if (result) await BpayInfo.updateOne({ Bemail: params.email }, params)
    else BpayInfo.create(params)
    return true;
  } catch (err) {
    console.error(err)
    return false;
  }
};

export const export_bspayInfo = async (flag: string, user: any) => {
  let statement;
  if (isSuperAdmin(user.permissionId._id)) {
    statement = await BpayInfo.find()
  } else {
    statement = await BpayInfo.find({ Bemail: user.email })
  }

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Business Payment Information_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >Client Login ID</th>';
      table += '<th >Client Legal Name</th>';
      table += '<th >Client Legal email</th>';
      table += '<th >Client Registration number</th>';
      table += '<th >Client VAT number </th>';
      table += '<th >Client City</th>';
      table += '<th >Client Postal Code</th>';
      table += '<th >Client Address 1</th>';
      table += '<th >Client Address 2</th>';
      table += '<th >Client website</th>';
      table += '<th >Created At</th>';
      table += '<th >Invoice Number</th>';
      table += '<th >Invoice Date</th>';
      table += '<th >Previous Payment Balance</th>';
      table += '<th >Total Invoiced Amount</th>';
      table += '<th >Amount Currency Type</th>';
      table += '<th >Current Payment Due Date</th>';
      table += '<th >Next Payment Due Date</th>';
      table += '<th >Payment Date</th>';
      table += '<th >Payment Method</th>';
      table += '<th >Payment Status</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.Bemail + '</td>';
        table += '<td>' + row.lname + '</td>';
        table += '<td>' + row.lemail + '</td>';
        table += '<td>' + row.registerNum + '</td>';
        table += '<td>' + row.vatNum + '</td>';
        table += '<td>' + row.city + '</td>';
        table += '<td>' + row.pcode + '</td>';
        table += '<td>' + row.address1 + '</td>';
        table += '<td>' + row.address2 + '</td>';
        table += '<td>' + row.site + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '<td>' + row.invoiceNum + '</td>';
        table += '<td>' + row.invoiceDate + '</td>';
        table += '<td>' + row.PrePayBalance + '</td>';
        table += '<td>' + row.totalInvoiceAmount + '</td>';
        table += '<td>' + row.amountCurType + '</td>';
        table += '<td>' + row.curPayDueDate + '</td>';
        table += '<td>' + row.nextPayDueDate + '</td>';
        table += '<td>' + row.payDate + '</td>';
        table += '<td>' + row.payMethod + '</td>';
        table += '<td>' + row.payStatus + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          Bemail: 'Client Login ID',
          lname: 'Client Legal Name',
          lemail: 'Client Legal email',
          registerNum: 'Client Registration number',
          vatNum: 'Client VAT number ',
          city: 'Client City',
          pcode: 'Client Postal Code',
          address1: 'Client Address 1',
          address2: 'Client Address 2',
          site: 'Client website',
          createdAt: 'Created At',
          invoiceNum: 'Invoice Number',
          invoiceDate: 'Invoice Date',
          PrePayBalance: 'Previous Payment Balance',
          totalInvoiceAmount: 'Total Invoiced Amount',
          amountCurType: 'Amount Currency Type',
          curPayDueDate: 'Current Payment Due Date',
          nextPayDueDate: 'Next Payment Due Date',
          payDate: 'Payment Date',
          payMethod: 'Payment Method',
          payStatus: 'Payment Status',
        }
      ];
      for (let i in statement) {
        rows.push({
          Bemail: statement[i].Bemail,
          lname: statement[i].lname,
          lemail: statement[i].lemail,
          registerNum: statement[i].registerNum,
          vatNum: statement[i].vatNum,
          city: statement[i].city,
          pcode: statement[i].pcode,
          address1: statement[i].address1,
          address2: statement[i].address2,
          site: statement[i].site,
          createdAt: new Date(statement[i].createdAt).toDateString(),
          invoiceNum: statement[i].invoiceNum,
          invoiceDate: statement[i].invoiceDate,
          PrePayBalance: statement[i].PrePayBalance,
          totalInvoiceAmount: statement[i].totalInvoiceAmount,
          amountCurType: statement[i].amountCurType,
          curPayDueDate: statement[i].curPayDueDate,
          nextPayDueDate: statement[i].nextPayDueDate,
          payDate: statement[i].payDate,
          payMethod: statement[i].payMethod,
          payStatus: statement[i].payStatus,
        });
      }
      filename = `Business Payment Information_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};