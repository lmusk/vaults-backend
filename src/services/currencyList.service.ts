import { Types } from 'mongoose';
import { PagenationProps } from 'index';
import {
  CurrencyList,
  ICurrency,
  IUser,
  Player,
  User,
  KYCModel
} from '../models';
import { KYCSTATUSType } from '../config/status';
import { create_pdf_file } from '../utils/csvexport';
import { create_csv_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';
const { getName } = require('country-list');

export const getByPaginate = async (params: PagenationProps) => {
  return await CurrencyList.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getKyclist = async (
  user: IUser,
  query?: { email: string; status: string }
) => {
  let match: any = { isDelete: false };
  if (!isSuperAdmin(user.permissionId._id)) {
    match = {
      isDelete: false,
      email: user.email
    };
  } else if (query && query?.email !== '') {
    match.email = query.email;
  }
  let users = await User.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'kycs', // Name of the `bankAccount` collection in MongoDB
        localField: 'email', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: 'userEmail', // Field in the `bankAccount` model
        as: 'kyc'
      }
    },
    {
      $project: {
        email: 1,
        id: 1,
        kyc: 1
      }
    }
  ]);

  const rows: any = {
    nationalIdentityCard: {
      label: 'NATIONAL IDENTITY CARD',
      validateOnline: true,
      step: 1
    },
    passport: { label: 'PASSPORT', validateOnline: true, step: 1 },
    residencePermit: {
      label: 'RESIDENCE PERMIT',
      validateOnline: true,
      step: 1
    },
    drivingLicense: { label: 'DRIVING LICENSE', validateOnline: true, step: 1 },

    // setp 2
    identityPhotoSelfie: {
      label: 'IDENTITY PHOTO SELFIE',
      validateOnline: true,
      step: 2
    },

    // step 3
    company_MOA: { label: 'Company MOA', step: 3 },
    company_AOA: { label: 'Company AOA', step: 3 },
    company_extract: { label: 'Company Extract', step: 3 },
    certification_of_incorporation: {
      label: 'Certificate of Incorporation',
      step: 3
    },
    group_ownership_structure: { label: 'Group Ownership Structure', step: 3 },
    UBO_Address_Proof: {
      label: 'UBO Address Proof - Utility Bill example',
      step: 3
    },
    register_of_Directors: { label: 'Register of Directors', step: 3 },
    Trade_License: { label: 'Trade License', step: 3 },
    VAT_Registration_Certificate: {
      label: 'VAT Registration Certificate',
      step: 3
    },
    Bizfile_from_ACRA_for_Singapore_Company: {
      label: 'Bizfile from ACRA for Singapore Company',
      step: 3
    },

    // step 4
    ejari: { label: 'EJARI', step: 4 },
    rentalContract: { label: 'RENTAL CONTRACT', step: 4 },
    employmentCertificate: { label: 'EMPLOYMENT_CERTIFICATE', step: 4 },
    paySlip: { label: 'PAY SLIP', step: 4 },
    utilityBill: { label: 'UTILITY Bill', step: 4 },
    bankStatement: { label: 'BANK STATEMENT', step: 4 },
    taxPayerIdentificationDocument: {
      label: 'TAX PAYER IDENTIFICATION DOCUMENT',
      step: 4
    },
    visaDocument: { label: 'VISA DOCUMENT', step: 4 },
    immigrationDocument: { label: 'IMMEGRATION DOCUMENT', step: 4 },
    legalEntityDocument: { label: 'LEGAL ENTITY DOCUMENT', step: 4 },
    insuranceCertificate: { label: 'INSURANCE CERTIFICATE', step: 4 },
    migrationCard: { label: 'MIGRATION CARD', step: 4 },
    snils: { label: 'SNILS', step: 4 },
    studentId: { label: 'STUDENT ID', step: 4 },
    vehicleRegistrationCertificate: {
      label: 'VEHICLE REGISTRATION CERTIFICATE',
      step: 4
    },
    voterId: { label: 'VOTER ID', step: 4 },
    workPatent: { label: 'WORK PATENT', step: 4 },
    workPermit: { label: 'WORK PERMIT', step: 4 }
  };

  let status = !query
    ? null
    : query.status;

  for (let keyName in rows) {
    if (status == 'all' || status == null)
      rows[keyName] = {
        ...rows[keyName],
        ...(users[0]?.kyc[0]?.[keyName] ?? {})
      };
    else {
      if (status == 'Postpone Evaluation' && (users[0]?.kyc[0]?.[keyName]?.status === status || users[0]?.kyc[0]?.[keyName]?.status === undefined))
        rows[keyName] = {
          ...rows[keyName],
          ...(users[0]?.kyc[0]?.[keyName] ?? {})
        };
      else if (users[0]?.kyc[0]?.[keyName]?.status === status)
        rows[keyName] = {
          ...rows[keyName],
          ...(users[0]?.kyc[0]?.[keyName] ?? {})
        };
      else delete rows[keyName];
    }
  }
  rows.createdBy = users[0]?.kyc[0]?.createdBy ?? '';
  rows.email = users[0]?.email ?? '';
  return {
    data: rows
  };
};

export const update_kyclist_s = async (data: any) => {
  const isExist = await KYCModel.findOne(data.condition, 'userEmail');
  if (!isExist) {
    return await KYCModel.create(data.body);
  }
  return await KYCModel.updateOne(data.condition, data.body);
};

export const updateKycStatus = async (
  field: string,
  status: string,
  userEmail: string,
  superuser: IUser
) => {
  const kycrow = await KYCModel.findOneAndUpdate(
    { userEmail: userEmail },
    { $set: { [`${field}.status`]: status } },
    { new: true }
  );
  if (!kycrow) {
    const body = {
      [field]: {
        createdAt: Date.now(),
        status: status
      },
      createdBy: superuser.email,
      userEmail: userEmail
    };
    const condition = {
      userEmail: userEmail
    };
    return await update_kyclist_s({ condition, body });
  }
  return kycrow
};

export const getAll = async (): Promise<{ label: string; value: string }[]> => {
  return await CurrencyList.aggregate([
    {
      $project: {
        label: '$currency',
        value: '$_id'
      }
    }
  ]);
};

export const get_usersKYC_s = async (user: IUser) => {
  let match: any = { isDelete: false };
  // if (!isSuperAdmin(user.permissionId._id)) {
  //   match = {
  //     isDelete: false,
  //     email: user.email
  //   };
  // }
  if (isSuperAdmin(user.permissionId._id)) {
    match = { isDelete: false };
  } else {
    match = {
      $or: [{ createdby: user.email }, { email: user.email }],
      isDelete: false
    };
  }
  return await User.find(match, 'email');
};

export const change_credit = async (_id: Types.ObjectId, balance: number) => {
  return await Player.findOneAndUpdate({ _id }, { $inc: { credit: balance } });
};

export const getOne = async (_id: string) => {
  return await CurrencyList.findOne({ _id });
};

export const createCurrency = async (params: ICurrency) => {
  let params_: any = params;

  let order = 0;
  let topitem: any = await CurrencyList.find()
    .sort({ order: -1 })
    .skip(0)
    .limit(1);
  if (topitem && topitem.length > 0) {
    order = topitem[0].order + 1;
  }
  params_['order'] = order;

  return await CurrencyList.create(params_);
};

export const changeOrderCurrency = async (flag: boolean, data: any) => {
  let row = data;
  let item = null;
  if (flag) {
    item = await CurrencyList.findOne({ order: { $lte: data.order - 1 } }).sort(
      { order: -1 }
    );
  } else {
    item = await CurrencyList.findOne({ order: { $gte: data.order + 1 } }).sort(
      { order: 1 }
    );
  }
  if (item) {
    let temp = item.order;
    item.order = row.order;
    row.order = temp;
    await CurrencyList.findOneAndUpdate(
      { _id: item._id },
      { order: item.order }
    );
    await CurrencyList.findOneAndUpdate({ _id: row.id }, { order: row.order });
  }

  return true;
};

export const deleteCurrency = async (params: string) => {
  return await CurrencyList.findByIdAndDelete(params);
};

export const editCurrency = async ({
  currency,
  icon,
  _id
}: {
  currency: string;
  icon: string;
  _id: Types.ObjectId;
}) => {
  const up = {
    icon,
    currency
  };
  return await CurrencyList.findOneAndUpdate({ _id }, up);
};

export const uploadDocuments = async (req: any, user: any) => {
  const front = req.files.front;
  const back = req.files.back;
  const documentType = req.body.documentType;
  let row = {
    userId: user._id,
    [documentType]: {
      front,
      back,
      status: KYCSTATUSType.uploaded
    }
  };
  return await KYCModel.findOneAndUpdate({ userId: user._id }, row, {
    upsert: true,
    new: true
  });
};

export const exportDocument_s = async (flag: string) => {
  const getStatus = (row: any, key: string, onlyText?: boolean) => {
    return row?.kyc?.[0]?.[key]?.status ?? KYCSTATUSType.pending;
  };
  const statement = await User.aggregate([
    {
      $lookup: {
        from: 'kycs', // Name of the `bankAccount` collection in MongoDB
        localField: '_id', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: 'userId', // Field in the `bankAccount` model
        as: 'kyc'
      }
    },
    {
      $project: {
        username: 1,
        countryCode: 1,
        id: 1,
        kyc: 1
      }
    }
  ]);

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `KYC/KYB_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%; word-break:break-word; font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >username</th>';
      table += '<th >country</th>';
      table += '<th >Passport</th>';
      table += '<th >Emirates ID</th>';
      table += '<th >Residency visa</th>';
      table += '<th >Latest DEWA Bill</th>';
      table += '<th >Latest Saving/Current Bank Account</th>';
      table += '</tr>';

      statement.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.username + '</td>';
        table +=
          '<td>' +
          getName(row.countryCode || '') +
          ' (' +
          row.countryCode +
          ')</td>';
        table +=
          '<td style="width: fit-content; display: flex; flex-direction: row">' +
          getStatus(row, 'passport') +
          '</td>';
        table +=
          '<td style="width: fit-content; display: flex; flex-direction: row">' +
          getStatus(row, 'emiratesid') +
          '</td>';
        table +=
          '<td style="width: fit-content; display: flex; flex-direction: row">' +
          getStatus(row, 'residencyvisa') +
          '</td>';
        table +=
          '<td style="width: fit-content; display: flex; flex-direction: row">' +
          getStatus(row, 'dewabill') +
          '</td>';
        table +=
          '<td style="width: fit-content; display: flex; flex-direction: row">' +
          getStatus(row, 'bankaccount') +
          '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          username: 'username',
          countryCode: 'country',
          passport: 'Passport',
          emiratesid: 'Emirates ID',
          residencyvisa: 'Residency visa',
          dewabill: 'Latest DEWA Bill',
          bankaccount: 'Latest Saving/Current Bank Account'
        }
      ];
      for (let i in statement) {
        rows.push({
          username: statement[i].username,
          countryCode:
            getName(statement[i].countryCode || '') +
            ' (' +
            statement[i].countryCode +
            ')',
          passport: getStatus(statement[i], 'passport', true),
          emiratesid: getStatus(statement[i], 'emiratesid', true),
          residencyvisa: getStatus(statement[i], 'residencyvisa', true),
          dewabill: getStatus(statement[i], 'dewabill', true),
          bankaccount: getStatus(statement[i], 'bankaccount', true)
        });
      }
      filename = `KYC/KYB_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
