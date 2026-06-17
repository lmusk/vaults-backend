import {
  Organization,
  IOrganization,
  IUser,
  IORGUser,
  ORGUser,
  ORG_KYCModel,
  User,
  VaultsVA
} from '../models';

import { Types } from 'mongoose';
import { KYCSTATUSType } from '../config/status';
import { create_pdf_file } from '../utils/csvexport';
import { create_csv_file } from '../utils/csvexport';
import { isOrgAdmin, isSuperAdmin, generatePassword, objectId, isOrgCustomer } from '../utils/library';
import nodemailer from 'nodemailer';
import { genderateHashPassword } from '../controllers/auth.controller';

const { getName } = require('country-list');

export const updateOne = async (params: IOrganization, user: IUser) => {
  const row = {
    ...params,
    userid: user._id
  };
  const rdata = await Organization.findOneAndUpdate(
    { userid: row.userid },
    row,
    { upsert: true, new: true }
  );
  if (rdata) {
    return rdata;
  } else {
    return false;
  }
};

export const getProfile = async (user: IUser) => {
  return await Organization.findOne({ userid: user._id });
};

//org kyc part

export const getKyclist = async (
  user: IORGUser,
  query?: { email: string; status: string }
) => {
  let match: any = { isDelete: false };
  if (!isSuperAdmin(user.permissionId._id) && !isOrgAdmin(user.permissionId._id)) {
    match = {
      isDelete: false,
      email: user.email
    };
  } else if (query && query?.email !== '') {
    match.email = query.email;
  }
  let orgusers = await ORGUser.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'orgkycs', // Name of the `bankAccount` collection in MongoDB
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

  let status = !query ? null : query.status;

  for (let keyName in rows) {
    console.log(orgusers[0]?.kyc[0])
    if (status == 'all' || status == null)
      rows[keyName] = {
        ...rows[keyName],
        ...(orgusers[0]?.kyc[0]?.[keyName] ?? {})
      };
    else {
      if (
        status == 'Not Submitted' &&
        (orgusers[0]?.kyc[0]?.[keyName]?.status === status ||
          orgusers[0]?.kyc[0]?.[keyName]?.status === undefined)
      )
        rows[keyName] = {
          ...rows[keyName],
          ...(orgusers[0]?.kyc[0]?.[keyName] ?? {})
        };
      else if (orgusers[0]?.kyc[0]?.[keyName]?.status === status)
        rows[keyName] = {
          ...rows[keyName],
          ...(orgusers[0]?.kyc[0]?.[keyName] ?? {})
        };
      else delete rows[keyName];
    }
  }
  rows.createdBy = orgusers[0]?.kyc[0]?.createdBy ?? '';
  rows.email = orgusers[0]?.email ?? '';
  return {
    data: rows
  };
};

export const update_kyclist_s = async (data: any) => {
  const isExist = await ORG_KYCModel.findOne(data.condition, 'userEmail');
  if (!isExist) {
    return await ORG_KYCModel.create(data.body);
  }
  return await ORG_KYCModel.updateOne(data.condition, data.body);
};

export const updateKycStatus = async (
  field: string,
  status: string,
  userEmail: string,
  superuser: IUser
) => {
  // return await ORG_KYCModel.findOneAndUpdate({ _id: id }, { status: status });

  const kycrow = await ORG_KYCModel.findOneAndUpdate(
    { userEmail: userEmail },
    { [`${field}.status`]: status },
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

export const updateKycCpmpleteStatus = async (id: string, status: number) => {
  // return await ORG_KYCModel.findOneAndUpdate({ _id: id }, { status: status });
  let updateKycStatus: any = await ORGUser.findOneAndUpdate(
    { _id: id },
    { is_kyc_completed: Boolean(status) },
    { new: true }
  );
  if (!updateKycStatus) return false

  if(status == 0 || !isOrgCustomer(updateKycStatus.permissionId)) return true

  let va_account: any = await VaultsVA.findOne({ $or: [{ org_userid: objectId(updateKycStatus._id) }, { [`orgusers.${updateKycStatus._id}`]: true }], status: true })

  console.log(va_account, 'va_account')
  let transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', // Replace with your SMTP server  
    port: 587, // Replace with your SMTP server port (587 for TLS)  
    secure: false, // Set true for port 465, false for other ports  
    auth: {
      user: 'support@vaults.vc', // Your SMTP username  
      pass: 'wybc hhxz urpr etos', // Your SMTP password  
    },
    tls: {
      ciphers: 'SSLv3'
    },
    debug: true
  });

  let content = `
    <div style="margin: auto; width: 100%; margin-top: 30px;">
      <div
        style='width: 700px;  margin: 0 auto;  font-size: 13px; position: relative; font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'>
        <img src="cid:logoImage" alt="logo" style="width: 130px; height: 50px;">
        <div style="border: 1px solid gray; border-radius: 3px; padding: 30px;">
          <p style="font-size: 18px; "><b>Dear `+ va_account.name + `</b></p>
          <p>We are delighted to formally welcome you. We are pleased to inform you that your KYC verification has been successfully completed, and you are now authorized to begin utilizing our portal for live transactions.</p>
          
          <p style="font-size: 14px; font-weight: 600; margin-bottom: 0px;">*Your Login Details:*</p>
          <div style="padding-left: 5px; ">
            <p style="margin: 5px 0px;"><b> - Username: </b>`+ va_account.name + `</p>
            <p style="margin: 5px 0px;"> - You should have already received your password in our previous email.</p>
          </div>

          <p>To begin, simply log in here: <a href='https://account.vaults.vc/login/' style='color: #4a98ec'>Click here</a> and you’re all set to start making live transactions!</p>
          <p>If you need any assistance for resetting your password, please plan for forgot password  <a href='https://account.vaults.vc/forgot-password/' style='color: #4a98ec'>Click here</a></p>
          <p>We are confident that this partnership will be both successful and rewarding. If you need any support or have any questions, don’t hesitate to contact our team at <a href="mailto: support@vaults.vc" style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>

          <p style="margin: 32px 0px;">We’re looking forward to a successful partnership.</p>
          <p style="margin: 8px 0px;">Best regards,</p>
          <p style="margin: 8px 0px;">Vaults Support Team,</p>
          <p style="margin: 8px 0px;">DIGIASIA BIOS</p>
          <p style="margin: 8px 0px;">Email: <a href="mailto: support@vaults.vc" style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
          <p style="margin: 8px 0px; margin-bottom: 16px;">Phone: +971 4 333 8154</p>
          <hr style="border-style: dashed; color: gray;">
          <p style="margin: 8px 0px; margin-top: 16px; color: #ae43b7; font-weight: 600;">Disclaimer: </p>
          <p style="margin: 8px 0px; color: #ae43b7;">For your security, please do not share your portal password with
            anyone. We will never ask for your password through email or other communication channels. If you suspect any
            suspicious activity on your account, please contact us immediately at <a href="mailto: support@vaults.vc"
              style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
        </div>
      </div>
    </div>
    `

  let mailOptions = {
    from: 'support@vaults.vc', // Sender address  
    to: updateKycStatus.email, // List of recipients  
    subject: 'Vaults - Welcome Onboard! KYC Verified & Ready for Live Transactions - ' + va_account.name, // Subject line  
    text: 'For you ' + new Date(), // Plain text body  
    html: content,// Optional HTML body
    attachments: [
      {
        filename: '1732543403626.png',
        path: 'http://localhost:3001/1732543403626.png', // Ensure this path is correct and accessible  
        cid: 'logoImage' // This must match the CID used in the HTML <img> tag  
      }
    ]
  };

  try {
    // Send mail  
    let info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return true
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

export const get_usersKYC_s = async (user: IORGUser) => {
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
  return await ORGUser.find(match, ['email', 'is_kyc_completed', 'permissionId']);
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
  return await ORG_KYCModel.findOneAndUpdate({ userId: user._id }, row, {
    upsert: true,
    new: true
  });
};

export const exportDocument_s = async (flag: string) => {
  const getStatus = (row: any, key: string, onlyText?: boolean) => {
    return row?.kyc?.[0]?.[key]?.status ?? KYCSTATUSType.pending;
  };
  const statement = await ORGUser.aggregate([
    {
      $lookup: {
        from: 'orgkycs', // Name of the `bankAccount` collection in MongoDB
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
      filename = `ORG_KYC/KYB_${new Date().valueOf()}.pdf`;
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
      filename = `ORG_KYC/KYB_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const sendEmialToCustomer = async (email: string) => {
  if (!email) return false
  let newPass = generatePassword()
  let hashPass = await genderateHashPassword(newPass)
  let updateOrgUser: any = await ORGUser.findOneAndUpdate({ email: email }, { password: hashPass }, { new: true })
  const va_account = await VaultsVA.aggregate([
    // {
    // $match: { org_customerid: updateOrgUser?._id }
    // },
    {
      $match: {
        $or: [{ org_userid: objectId(updateOrgUser._id) }, { [`orgusers.${updateOrgUser._id}`]: true }], status: true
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
      $unwind: '$currency'
    },
    {
      $lookup: {
        from: 'bank_providers',
        localField: 'bankpd_id',
        foreignField: '_id',
        as: 'bankpd_id'
      }
    },
    {
      $unwind: {
        path: '$bankpd_id',
        preserveNullAndEmptyArrays: true
      }
    }
  ]);

  let transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', // Replace with your SMTP server  
    port: 587, // Replace with your SMTP server port (587 for TLS)  
    secure: false, // Set true for port 465, false for other ports  
    auth: {
      user: 'support@vaults.vc', // Your SMTP username  
      pass: 'wybc hhxz urpr etos', // Your SMTP password  
    },
    tls: {
      ciphers: 'SSLv3'
    },
    debug: true
  });

  let content = `
    <div style="margin: auto; width: 100%; margin-top: 30px;">
    <div
      style='width: 700px;  margin: 0 auto;  font-size: 13px; position: relative; font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"'>
      <img src="cid:logoImage" alt="logo" style="width: 130px; height: 50px;">
      <div style="border: 1px solid gray; border-radius: 3px; padding: 30px;">
        <p style="font-size: 18px; "><b>Dear ` + va_account[0].name + `</b></p>
        <p>Greetings of the day !</p>
        <p>We’re excited to have your business on board.</p>
        <p>As part of your company onboarding, we have created your account and are providing you with the login details to get started. Please find them below:</p>
        
        <p style="font-size: 14px; font-weight: 600; margin-bottom: 0px;">Login Details</p>
        <div style="padding-left: 5px; border-left: 2px solid #1D81EC;">
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Username: </b>` + updateOrgUser.username + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Temporary Password: </b> `+ newPass + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Login URL for Kyc: </b><a href='https://account.vaults.vc/kycmanager/' style='color: #4a98ec'>https://account.vaults.vc/kycmanager/</a></p>
          <p style="margin: 5px 0px; color: #1D81EC;">For your account security, we request you to change your password after logging in using "Profile Setting"</p>
        </div>

        <div style="padding-left: 5px; border-left: 2px solid #1D81EC; margin-top: 16px;">
          <p style="margin: 5px 0px; color: #ae43b7;">The bank's Compliance and Governance team created an IBAN (International Bank Account Number) and the KYC details submission in the portal is pending.</p>
          <p style="margin: 5px 0px; color: #ae43b7;">Kindly upload the KYC / KYB using the portal login at the earliest to make this IBAN Live.</p>
        </div>

        <p style="font-size: 14px; font-weight: 600; margin-bottom: 0px;">IBAN / Bank Account Details:</p>
        <div style="padding-left: 5px; border-left: 2px solid #1D81EC;">
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Account Number: </b>`+ va_account[0].accountNumber + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Account Name: </b>`+ va_account[0].name + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Currency: </b>`+ va_account[0].currency.currency + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Bank Name: </b>`+ va_account[0].bankpd_id.bank_name + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Branch Name: </b>`+ va_account[0].bankpd_id.branch + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Swift Code: </b> `+ va_account[0].bankpd_id.swift_code + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Bank Address: </b>`+ va_account[0].bankpd_id.bank_address + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Correspondent Bank: </b>`+ va_account[0].bankpd_id.correspondent_bank + `</p>
          <p style="margin: 5px 0px; color: #1D81EC;"><b>Correspondent Swift Address: </b>`+ va_account[0].bankpd_id.correspondent_swift + `</p>
        </div>
        <p>If you encounter any issues or have questions while logging in, please don’t hesitate to reach out to us. We’re here to assist you!</p>
        <p style="margin: 32px 0px;">We’re looking forward to a successful partnership.</p>
        <p style="margin: 8px 0px;">Best regards,</p>
        <p style="margin: 8px 0px;">Vaults Support Team,</p>
        <p style="margin: 8px 0px;">DIGIASIA BIOS</p>
        <p style="margin: 8px 0px;">Email: <a href="mailto: support@vaults.vc"
            style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
        <p style="margin: 8px 0px; margin-bottom: 16px;">Phone: +971 4 333 8154</p>
        <hr style="border-style: dashed; color: gray;">
        <p style="margin: 8px 0px; margin-top: 16px; color: #ae43b7; font-weight: 600;">Disclaimer: </p>
        <p style="margin: 8px 0px; color: #ae43b7;">For your security, please do not share your portal password with
          anyone. We will never ask for your password through email or other communication channels. If you suspect any
          suspicious activity on your account, please contact us immediately at <a href="mailto: support@vaults.vc"
            style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
      </div>
    </div>
  </div>
  `

  let mailOptions = {
    from: 'support@vaults.vc', // Sender address  
    to: email, // List of recipients  
    subject: 'Your Vaults Account Details – Welcome Aboard, Let’s Begin! - ' + va_account[0].name, // Subject line  
    text: 'For you ' + new Date(), // Plain text body  
    html: content,// Optional HTML body
    attachments: [
      {
        filename: '1732543403626.png',
        path: 'http://localhost:3001/1732543403626.png', // Ensure this path is correct and accessible  
        cid: 'logoImage' // This must match the CID used in the HTML <img> tag  
      }
    ]
  };

  try {
    // Send mail  
    let info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
    return true
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}
