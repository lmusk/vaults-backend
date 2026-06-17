
import { PagenationProps } from 'index';
import { ORGUser, Payee } from '../models';
import { isOrgAdmin, isOrgCustomer, isSuperAdmin, objectId } from '../utils/library';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { Country, State, City } from 'country-state-city'
import { Types } from 'mongoose';

type queryType = {
  sender_company_name: string,
  receiver_company_name: string,
  bank_name: string,
  bank_account_num: string,
  receiver_bank_name: string,
  bank_country?: string,
  currency?: string,
  bic_swift: string
}

export const createPayees = async (payee: any): Promise<{ status: boolean; msg?: string; }> => {
  await Payee.create(payee);
  return {
    status: true
  };
};

export const getPayeeByPaginate = async (
  params: PagenationProps,
  user: any,
  query?: queryType,
): Promise<any> => {
  let query1: any = { isDelete: false }
  var ids: any = []
  if (user.isOrg && !isSuperAdmin(user.permissionId._id)) {
    if (isOrgCustomer(user.permissionId._id)) {
      query1.user = user._id;
    } else if (isOrgAdmin(user.permissionId._id)) {
      const orgDatas = await ORGUser.find({ orguser_id: user._id })
      ids = orgDatas.map(data => data._id)
      ids.push(user._id)
      query1.user = { $in: ids }
    } else {
      const org_user = await ORGUser.findById(user._id)
      const org_admin = await ORGUser.findById(org_user.orguser_id)
      const orgDatas = await ORGUser.find({ orguser_id: org_user.orguser_id })
      ids = orgDatas.map(data => data._id)
      ids.push(org_admin._id)
      query1.user = { $in: ids }
    }
  } else if (!isSuperAdmin(user.permissionId._id)) query1.user = user._id;

  interface Query {
    [key: string]: string;
  }
  const query2: Query = query;
  if (query2?.currency) {
    query1.currency = query2.currency
    await delete query2.currency
  }
  let regexQueries: any = [];
  query2 ? regexQueries = Object.keys(query2).map((key: any) => ({ [key]: new RegExp(query2[key] as string) })) : '';
  const totalCount = await Payee.countDocuments(query1)
  regexQueries.push(query1);
  const payees = await Payee.find({ $and: regexQueries }).populate('currency').skip(params.page * params.pageSize).limit(params.pageSize);
  return {
    data: payees,
    page: params.page,
    limit: params.pageSize,
    totalCount: totalCount
  }
}

export const getAllPayees = async (user: any): Promise<any> => {
  let query: any = { isDelete: false }
  var ids: any = []
  if (user.isOrg && !isSuperAdmin(user.permissionId._id)) {
    if (isOrgCustomer(user.permissionId._id)) {
      query.user = user._id;
    } else if (isOrgAdmin(user.permissionId._id)) {
      const orgDatas = await ORGUser.find({ orguser_id: user._id })
      ids = orgDatas.map(data => data._id)
      ids.push(user._id)
      query.user = { $in: ids }
    } else {
      const org_user = await ORGUser.findById(user._id)
      const org_admin = await ORGUser.findById(org_user.orguser_id)
      const orgDatas = await ORGUser.find({ orguser_id: org_user.orguser_id })
      ids = orgDatas.map(data => data._id)
      ids.push(org_admin._id)
      query.user = { $in: ids }
    }
  } else if (!isSuperAdmin(user.permissionId._id)) query.user = user._id;

  return await Payee.find(query).populate('currency')
}


export const changeStatus = async (_id: any, isChecked: boolean): Promise<any> => {
  let uprow = { status: isChecked ? "allow" : "reject" }
  return await Payee.findByIdAndUpdate(_id, uprow)
}

export const changeFileName = async (params: any): Promise<any> => {
  return await Payee.findByIdAndUpdate(params._id, { [params.field]: params.filename })
}

export const deletePayee = async (_id: any): Promise<any> => {
  const uprow = {
    isDelete: true,
    status: 'block'
  }
  return await Payee.findByIdAndUpdate(_id, uprow)
}

export const updatePayees = async (
  payee: any,
): Promise<{ status: boolean; msg?: string; }> => {
  let _id = payee._id;
  delete payee._id;
  await Payee.findByIdAndUpdate(_id, payee);
  return {
    status: true
  };
};

export const exportPayee = async (flag: string, user: any, query: queryType): Promise<any> => {
  let query1: any = { isDelete: false }
  if (!isSuperAdmin(user.permissionId._id)) {
    query1.user = user._id;
  }
  interface Query {
    [key: string]: string;
  }
  const query2: Query = query;
  if (query2.currency) {
    query1.currency = query2.currency
    delete query2.currency
  }
  const regexQueries = Object.keys(query2).map((key: any) => ({ [key]: new RegExp(query2[key] as string) }));
  regexQueries.push(query1);
  const payees = await Payee.find({ $and: regexQueries }).populate('currency');
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `payees_${new Date().valueOf()}.pdf`;
      let table = ''
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Sender Company Name</th>';
      table += '<th >Sender Company Registration Number</th>';
      table += '<th >Sender Phone Number</th>';
      table += '<th >Sender Country</th>';
      table += '<th >Sender Address Line 1</th>';
      table += '<th >Sender Address Line 2</th>';
      table += '<th >Sender Company State</th>';
      table += '<th >Sender Company City</th>';
      table += '<th >Sender Post Code</th>';
      table += '<th >Sender KYT Document</th>';
      table += '<th >Relationship With Receiver</th>';
      table += '<th >Receiver Company Name</th>';
      table += '<th >Receiver Company Registration Number</th>';
      table += '<th >Receiver Phone Number</th>';
      table += '<th >Receiver Country</th>';
      table += '<th >Receiver Address Line 1</th>';
      table += '<th >Receiver Address Line 2</th>';
      table += '<th >Receiver Company State</th>';
      table += '<th >Receiver Company City</th>';
      table += '<th >Receiver Post Code</th>';
      table += '<th >Receiver KYT Document</th>';
      table += '<th >Bank Account Holder Name</th>';
      table += '<th >Bank Account Number</th>';
      table += '<th >Bank Country</th>';
      table += '<th >Currency</th>';
      table += '<th >Receiving Bank Code</th>';
      table += '<th >Intermediary Bank Code</th>';
      table += '<th >Intermediary Bank ABA</th>';
      table += '<th >Intermediary Bank Name</th>';
      table += '<th >Beneficiary KYT Document</th>';
      table += '</tr>';

      payees.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.sender_company_name + '</td>';
        table += '<td>' + row.sender_registration_num + '</td>';
        table += '<td>' + row.sender_phone_num + '</td>';
        table += '<td>' + Country.getCountryByCode(row.sender_country_of_incorporation)?.name + '</td>';
        table += '<td>' + row.sender_address1 + '</td>';
        table += '<td>' + row.sender_address2 + '</td>';
        table += '<td>' + State.getStateByCode(row.sender_com_state)?.name + '</td>';
        table += '<td>' + row.sender_com_city + '</td>';
        table += '<td>' + row.sender_post_code + '</td>';
        table += '<td>' + row.sender_kyt_document + '</td>';
        table += '<td>' + row.relationship_with_receiver + '</td>';
        table += '<td>' + row.receiver_company_name + '</td>';
        table += '<td>' + row.receiver_registration_num + '</td>';
        table += '<td>' + row.receiver_phone_num + '</td>';
        table += '<td>' + Country.getCountryByCode(row.receiver_country_of_incorporation)?.name + '</td>';
        table += '<td>' + row.receiver_address1 + '</td>';
        table += '<td>' + row.receiver_address2 + '</td>';
        table += '<td>' + State.getStateByCode(row.receiver_com_state)?.name + '</td>';
        table += '<td>' + row.receiver_com_city + '</td>';
        table += '<td>' + row.receiver_post_code + '</td>';
        table += '<td>' + row.receiver_kyt_document + '</td>';
        table += '<td>' + row.bank_name + '</td>';
        table += '<td>' + row.bank_account_num + '</td>';
        table += '<td>' + Country.getCountryByCode(row.bank_country)?.name + '</td>';
        table += '<td>' + row.currency.currency + '</td>';
        table += '<td>' + row.bic_swift + '</td>';
        table += '<td>' + row.intermediary_bank_swift_code + '</td>';
        table += '<td>' + row.bank_ABA + '</td>';
        table += '<td>' + row.intermediary_bank_name + '</td>';
        table += '<td>' + row.beneficiary_kyt_document + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      filename = `payees_${new Date().valueOf()}.csv`;
      let rows: any = [
        {
          sender_company_name: 'Sender Company Name',
          sender_registration_num: 'Sender Company Registration Number',
          sender_phone_num: 'Sender Phone Number',
          sender_country_of_incorporation: 'Sender Country',
          sender_address1: 'Sender Address Line 1',
          sender_address2: 'Sender Address Line 2',
          sender_com_state: 'Sender Company State',
          sender_com_city: 'Sender Company City',
          sender_post_code: 'Sender Post Code',
          sender_kyt_document: 'Sender KYT Document',
          relationship_with_receiver: 'Relationship With Receiver',
          receiver_company_name: 'Receiver Company Name',
          receiver_registration_num: 'Receiver Company Registration Number',
          receiver_phone_num: 'Receiver Phone Number',
          receiver_country_of_incorporation: 'Receiver Country',
          receiver_address1: 'Receiver Address Line 1',
          receiver_address2: 'Receiver Address Line 2',
          trxDesp2: 'Receiver Company State',
          receiver_com_city: 'Receiver Company City',
          receiver_post_code: 'Receiver Post Code',
          receiver_kyt_document: 'Receiver KYT Document',
          bank_name: 'Bank Account Holder Name',
          bank_account_num: 'Bank Account Number',
          bank_country: 'Bank Country',
          currency: 'Currency',
          bic_swift: 'Receiving Bank Code',
          intermediary_bank_swift_code: 'Intermediary Bank Code',
          bank_ABA: 'Intermediary Bank ABA',
          intermediary_bank_name: 'Intermediary Bank Name',
          beneficiary_kyt_document: 'Bank KYT Document',
        }
      ];
      for (let i in payees) {
        let row: any = payees[i]
        rows.push({
          sender_company_name: row.sender_company_name,
          sender_registration_num: row.sender_registration_num,
          sender_phone_num: row.sender_phone_num,
          sender_country_of_incorporation: Country.getCountryByCode(row.sender_country_of_incorporation)?.name,
          sender_address1: row.sender_address1,
          sender_address2: row.sender_address2,
          sender_com_state: State.getStateByCode(row.sender_com_state)?.name,
          sender_com_city: row.sender_com_city,
          sender_post_code: row.sender_post_code,
          sender_kyt_document: row.sender_kyt_document,
          relationship_with_receiver: row.relationship_with_receiver,
          receiver_company_name: row.receiver_company_name,
          receiver_registration_num: row.receiver_registration_num,
          receiver_phone_num: row.receiver_phone_num,
          receiver_country_of_incorporation: Country.getCountryByCode(row.receiver_country_of_incorporation)?.name,
          receiver_address1: row.receiver_address1,
          receiver_address2: row.receiver_address2,
          receiver_com_state: State.getStateByCode(row.receiver_com_state)?.name,
          receiver_com_city: row.receiver_com_city,
          receiver_post_code: row.receiver_post_code,
          receiver_kyt_document: row.receiver_kyt_document,
          bank_name: row.bank_name,
          bank_account_num: row.bank_account_num,
          bank_country: Country.getCountryByCode(row.bank_country)?.name,
          currency: row.currency.currency,
          bic_swift: row.bic_swift,
          intermediary_bank_swift_code: row.intermediary_bank_swift_code,
          bank_ABA: row.bank_ABA,
          intermediary_bank_name: row.intermediary_bank_name,
          beneficiary_kyt_document: row.beneficiary_kyt_document,
        });
        await create_csv_file(rows, filename);
        break;
      }
  }
  return filename;
}