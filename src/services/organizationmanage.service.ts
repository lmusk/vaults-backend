import { Response } from 'express';
import { IOrgBilling, OrgBillingModel, ORGUser, VaultsVA } from '../models';

import httpStatus from 'http-status';
import { sendError } from '../utils';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { PagenationProps } from 'index';
import { isSuperAdmin, objectId } from '../utils/library';
import path from 'path';

export const getOrgBillinglist = async (
  params: PagenationProps,
  user: any
) => {
  console.log(user._id)
  if (isSuperAdmin(user?.permissionId._id)) {
    return await OrgBillingModel.paginate(
      {},
      {
        page: params.page,
        limit: params.pageSize,
        sortBy: 'createdAt:asc',
        populate: 'created_userid,currency'
      }
    );
  } else {
    const orgUser = await ORGUser.findById(user._id);

    // console.log(orgUser)
    return await OrgBillingModel.paginate(
      { _id: orgUser.billing_id }, // Filter by the billing_id found in OrgUser
      {
        page: params.page,
        limit: params.pageSize,
        sort: { createdAt: 'asc' },
        populate: 'created_userid,currency'
      }
    );
  }
};

export const createOrgBilling = async (param: IOrgBilling) => {
  return await OrgBillingModel.create(param);
};

export const updateOrgBilling = (
  param: Partial<IOrgBilling>
): Promise<IOrgBilling> => {
  return OrgBillingModel.findOneAndUpdate({ _id: param._id }, param, {
    new: true
  });
};

export const deleteOrgBilling = async (id: string) => {
  return await OrgBillingModel.findByIdAndDelete(id);
};

export const exportOrgBilling = async (flag: string) => {
  const statement: any = await OrgBillingModel.find()
    .populate('created_userid')
    .populate('currency');
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `orgbilling_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';

      table += '<th >name</th>';
      table += '<th >Currency</th>';
      table += '<th >bank_charges</th>';

      table += '<th >own_inward_float</th>';
      table += '<th >own_inward_fixed</th>';
      table += '<th >own_outward_float</th>';
      table += '<th >own_outward_fixed</th>';

      table += '<th >Customer_inward_float</th>';
      table += '<th >Customer_inward_fixed</th>';
      table += '<th >Customer_outward_float</th>';
      table += '<th >Customer_outward_fixed</th>';

      table += '<th >External_inward_float</th>';
      table += '<th >External_inward_fixed</th>';
      table += '<th >External_outward_float</th>';
      table += '<th >External_outward_fixed</th>';

      table += '<th >Payee_inward_float</th>';
      table += '<th >Payee_inward_fixed</th>';
      table += '<th >Payee_outward_float</th>';
      table += '<th >Payee_outward_fixed</th>';

      table += '<th >account_opening_cost</th>';
      table += '<th >account_modification</th>';
      table += '<th >account_mmg</th>';
      table += '<th >min_deposit</th>';
      table += '<th >min_account_balance</th>';
      table += '<th >usdt_deposit</th>';
      table += '<th >usdt_withdraw</th>';

      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.name + '</td>';
        table += '<td>' + row.currency.currency + '</td>';
        table += '<td>' + row.bank_charges + '</td>';

        table += '<td>' + row.own_inward_float + '</td>';
        table += '<td>' + row.own_inward_fixed + '</td>';
        table += '<td>' + row.own_outward_float + '</td>';
        table += '<td>' + row.own_outward_fixed + '</td>';

        table += '<td>' + row.Customer_inward_float + '</td>';
        table += '<td>' + row.Customer_inward_fixed + '</td>';
        table += '<td>' + row.Customer_outward_float + '</td>';
        table += '<td>' + row.Customer_outward_fixed + '</td>';

        table += '<td>' + row.External_inward_float + '</td>';
        table += '<td>' + row.External_inward_fixed + '</td>';
        table += '<td>' + row.External_outward_float + '</td>';
        table += '<td>' + row.External_outward_fixed + '</td>';

        table += '<td>' + row.Payee_inward_float + '</td>';
        table += '<td>' + row.Payee_inward_fixed + '</td>';
        table += '<td>' + row.Payee_outward_float + '</td>';
        table += '<td>' + row.Payee_outward_fixed + '</td>';

        table += '<td>' + row.account_opening_cost + '</td>';
        table += '<td>' + row.account_modification + '</td>';
        table += '<td>' + row.account_mmg + '</td>';
        table += '<td>' + row.min_deposit + '</td>';
        table += '<td>' + row.min_account_balance + '</td>';
        table += '<td>' + row.usdt_deposit + '</td>';
        table += '<td>' + row.usdt_withdraw + '</td>';

        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          name: 'name',
          currency: 'Currency',
          bank_charges: 'bank charges',

          own_inward_float: 'Own Inward Float',
          own_inward_fixed: 'Own Inward Fixed',
          own_outward_float: 'Own Outward Float',
          own_outward_fixed: 'Own Outward Fixed',

          Customer_inward_float: 'Customer Inward Float',
          Customer_inward_fixed: 'Customer Inward Fixed',
          Customer_outward_float: 'Customer Outward Float',
          Customer_outward_fixed: 'Customer Outward Fixed',

          External_inward_float: 'External Inward Float',
          External_inward_fixed: 'External Inward Fixed',
          External_outward_float: 'External Outward Float',
          External_outward_fixed: 'External Outward Fixed',

          Payee_inward_float: 'Payee Inward Float',
          Payee_inward_fixed: 'Payee Inward Fixed',
          Payee_outward_float: 'Payee Outward Float',
          Payee_outward_fixed: 'Payee Outward Fixed',

          account_opening_cost: 'Account Opening Cost',
          account_modification: 'Account Modification',
          account_mmg: 'Account MMG',
          min_deposit: 'Min Deposit',
          min_account_balance: 'Min Account Balance',
          usdt_deposit: 'USDT Deposit',
          usdt_withdraw: 'USDT Withdraw'

        }
      ];
      for (let i in statement) {
        rows.push({
          name: statement[i].name,
          currency: statement[i].currency.currency,
          bank_charges: statement[i].bank_charges,

          own_inward_float: statement[i].own_inward_float,
          own_inward_fixed: statement[i].own_inward_fixed,
          own_outward_float: statement[i].own_outward_float,
          own_outward_fixed: statement[i].own_outward_fixed,

          Customer_inward_float: statement[i].Customer_inward_float,
          Customer_inward_fixed: statement[i].Customer_inward_fixed,
          Customer_outward_float: statement[i].Customer_outward_float,
          Customer_outward_fixed: statement[i].Customer_outward_fixed,

          External_inward_float: statement[i].External_inward_float,
          External_inward_fixed: statement[i].External_inward_fixed,
          External_outward_float: statement[i].External_outward_float,
          External_outward_fixed: statement[i].External_outward_fixed,

          Payee_inward_float: statement[i].Payee_inward_float,
          Payee_inward_fixed: statement[i].Payee_inward_fixed,
          Payee_outward_float: statement[i].Payee_outward_float,
          Payee_outward_fixed: statement[i].Payee_outward_fixed,

          account_opening_cost: statement[i].account_opening_cost,
          account_modification: statement[i].account_modification,
          account_mmg: statement[i].account_mmg,
          min_deposit: statement[i].min_deposit,
          min_account_balance: statement[i].min_account_balance,
          usdt_deposit: statement[i].usdt_deposit,
          usdt_withdraw: statement[i].usdt_withdraw

        });
      }
      filename = `orgbilling_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const getAllOrgBilling = async () => {
  return await OrgBillingModel.find();
};

export const getMinAccountBalanceFromBilling = async (va_accountid: string) => {
  const billing = await VaultsVA.aggregate([
    {
      $match: { _id: objectId(va_accountid) }
    },
    {
      $lookup: {
        from: "orgusers",
        localField: "org_userid",
        foreignField: "_id",
        as: "orguser"
      }
    },
    {
      $unwind: '$orguser'
    },
    {
      $lookup: {
        from: "organizationbillings",
        localField: "orguser.billing_id",
        foreignField: "_id",
        as: "billing"
      }
    },
    {
      $unwind: '$billing'
    },
    {
      $project: {
        '_id': '$_id', // Exclude _id field if not needed  
        'min_account_balance': '$billing.min_account_balance',
        'Payee_outward_float': '$billing.Payee_outward_float',
        'Payee_outward_fixed': '$billing.Payee_outward_fixed'
      }
    }
  ])

  return billing[0] ? billing[0] : null;
}
