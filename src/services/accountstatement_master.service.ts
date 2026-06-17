import { PagenationProps } from 'index';
import { AccountstatementMaster, ClientLedgerTRX, IAccountstatementMaster, OrgBillingModel, VaultsVA, ORGUser, VaultsVaWallet, VaultsVaWalletHistory, AccountstatementFlaggedTRX } from '../models';
import { create_csv_file, create_csv_file_1, create_pdf_file } from '../utils/csvexport';
import { generateOnlyLetterRandomString, getRandomDigit, getUniqueDigit, isOrgAdmin, isOrgCustomer, isOrgUser, isSuperAdmin, objectId } from '../utils/library';
import { Types } from 'mongoose';
import { balance_update } from './vaultsVA.service';
import { Country, State, City } from 'country-state-city'
import { organizationCustomerPermisionId, organizationUserPermisionId } from '../config/status';
import nodemailer from 'nodemailer';
import dayjs from 'dayjs'

type queryType = {
  bankDetail: string;
  credit: string;
  debit: string;
  runningBalance: string;
  trxDesp1: string;
  trxDesp2: string;
  typeof_transaction: string;
  dateFrom: string | null | undefined;
  dateTo: string | null | undefined;
  valueDateFrom: string | null | undefined;
  valueDateTo: string | null | undefined;
  va_accountid: string
  org_userid: string
  no?: number,
  processedstatus: string
}

type dashboardqueryType = {
  dateFrom: string | null | undefined;
  dateTo: string | null | undefined;
  processedstatus: string,
  transactionId: string,
  credit: number,
  debit: number
}

const filterByDate = (dateFrom: string, dateTo: string) => {
  // console.log(dateFrom, 'first------------')
  const fromDate = new Date(dateFrom);
  // console.log(fromDate, 'before converted')
  fromDate.setUTCHours(0, 0, 0, 0);
  // console.log(fromDate.toISOString(), '888888888888888888')

  // Set up the date range for the entire day in UTC
  let toDate;
  if (dateTo) {
    toDate = new Date(dateTo);
  } else {
    toDate = new Date(fromDate);
  }
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  // console.log(fromDate, 'converted')
  // console.log(toDate, 'converted')

  return {
    $gte: fromDate,
    $lt: toDate
  };
};
const filterByDate1 = (dateFrom: string, dateTo: string) => {
  dateFrom = dateFrom.split('T')[0]
  const fromDate = new Date(dateFrom);
  console.log(fromDate.toISOString(), 'before converted')
  fromDate.setUTCHours(0, 0, 0, 0);

  // Set up the date range for the entire day in UTC
  let toDate;
  if (dateTo) {
    toDate = new Date(dateTo);
  } else {
    toDate = new Date(fromDate);
  }
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  console.log(fromDate, 'converted')
  console.log(toDate, 'converted')

  return {
    $gte: fromDate,
    $lt: toDate
  };
};

export const changeStatementFlaggedMark = async (masterId: string, reason: string) => {
  const update = await AccountstatementFlaggedTRX.findOneAndUpdate({ master_id: objectId(masterId) }, { master_id: objectId(masterId), reason }, { upsert: true, new: true });
  if (!update) return false
  else {
    let master_data: any = await AccountstatementMaster.findById(objectId(masterId)).populate('va_accountid')
    let org_data = master_data.va_accountid.org_customerid ? (await ORGUser.findById(master_data.va_accountid.org_customerid)) : await ORGUser.findById(master_data.va_accountid.org_userid)
    let requestId = dayjs().format('YYYYMMDDHHmmss');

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
            <p style="font-size: 18px; "><b>Dear ` + org_data.username + `,</b></p>
            <p>I hope this message finds you well.</p>
            <p>We are writing to inform you that the transaction with the ID `+ master_data?.transactionId + ` has been flagged for
              additional review as part of our ongoing compliance procedures. In order to proceed, we kindly request that
              you provide the necessary Know Your Customer (KYC) documentation.</p>
            <p style="color: #1D81EC; padding-left: 5px; border-left: 2px solid #1D81EC;">Please submit the following information at your earliest convenience:</p>
            <div style="padding-left: 5px; border-left: 2px solid #1D81EC;">
              <p style="margin: 5px 0px; color: #1D81EC;"><b>1.</b> POI - (Passport/govt ID)</p>
              <p style="margin: 5px 0px; color: #1D81EC;"><b>2.</b> POA (Within the last 3 months) - Phone bill, utility bill, bank statement.</p>
              <p style="margin: 5px 0px; color: #1D81EC;"><b>3.</b> Source of Wealth - supporting doc to show how client generate
                income/wealth e.g.,
                employment Letter, pay slips, Sale and Purchase agreement, Investment portfolio, inheritance, gift letter </p>
              <p style="margin: 5px 0px; color: #1D81EC;"><b>4.</b> Source of Funds - Latest bank statement</p>
              <p style="margin: 5px 0px; color: #1D81EC;"><b>5.</b>Politically Exposed Person (PEP) Declaration Status: Yes/No and if yes, further details are needed for Enhanced Due Diligence (EDD) \n
              \t a. Nature of Business \n
              \t b. Reason for Opening an Account \n
            </div>
            <p style="color: #1D81EC; padding-left: 5px; border-left: 2px solid #1D81EC;">This will help us ensure that we are in full compliance with applicable regulations and allow us to complete the processing of your transaction.</p>
            <p>If you have any questions or need assistance with this process, feel free   to reach out. We appreciate your
              prompt attention to this matter and look forward to receiving the required documentation.</p>
            <p style="margin: 32px 0px">Thank you for your cooperation.</p>
            <p style="margin: 8px 0px;">Best regards,</p>
            <p style="margin: 8px 0px;">Vaults Support Team,</p>
            <p style="margin: 8px 0px;">DIGIASIA BIOS</p>
            <p style="margin: 8px 0px;">Email: <a href="mailto: support@vaults.vc"
                style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>
            <p style="margin: 8px 0px; margin-bottom: 16px;">Phone: +971 4 333 8154</p>
            <hr style="border-style: dashed; color: gray;">
            <p style="margin: 8px 0px; margin-top: 16px; color: #ae43b7; font-weight: 600;">Disclaimer: </p>
            <p style="margin: 8px 0px; color: #ae43b7;">For your security, please do not share your portal password with anyone. We will never ask for your password through email or other communication channels. If you suspect any suspicious activity on your account, please contact us immediately at <a href="mailto: support@vaults.vc"  style="text-decoration: underline; color: #1d81e6; cursor: pointer;">support@vaults.vc</a></p>		
          </div>
        </div>
      </div>
      `
    let mailOptions = {
      from: 'support@vaults.vc', // Sender address  
      to: org_data.email, // List of recipients  
      cc: 'subir.lohani@digiasia.asia', // CC recipient(s), can be a string or an array of strings  
      subject: `Vaults - Action Required: Additional KYC Information for Transaction ID ${master_data?.transactionId}`,
      text: 'For you ' + requestId, // Plain text body  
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
      return false
    }
  }
}

export const getStatementMasterByPaginate = async (params: PagenationProps, user: any, query?: queryType) => {
  let sort: any = { no: -1 }
  if (params.sort && params.sort.field) {
    if (params.sort.sort == 'asc') sort = { [params.sort.field]: 1 };
    else sort = { [params.sort.field]: -1 }
  }
  let match: any = {};
  let ormatch: any = {
  };

  if (query && !query.no) {
    Object.keys(query).map(
      (key: string) =>
        (match[key] = new RegExp(query[key as keyof queryType] as string, 'i'))
    );
    if (query.dateFrom) {
      delete match.dateFrom;
      delete match.dateTo;
      match.date = filterByDate(query.dateFrom, query.dateTo);
    }

    delete match.credit;
    delete match.debit;
    delete match.runningBalance;
    delete match.va_accountid;
    delete match.org_userid;
    delete match.filter;
    delete match.typeof_transaction;
    delete match.no;
    delete match.processedstatus

    if (query.va_accountid && query.va_accountid.length) {
      match.va_accountid = objectId(query.va_accountid);
    }

    if (query.typeof_transaction && query.typeof_transaction.length) {
      match.typeof_transactionid = objectId(query.typeof_transaction);
    }

    if (query.processedstatus && query.processedstatus === 'pending') {
      match.processedstatus = { $in: ['', 'processing'] }
    }


    if (query.org_userid && query.org_userid.length) {
      ormatch = {
        "va_accountid.org_userid": objectId(query.org_userid)
      }
    }
    if (user.isOrg) {
      ormatch["va_accountid.org_userid"] = objectId(user._id)
    }
  } else match.no = Number(query.no)

  let params_ = {
    page: 0,
    pageSize: 10
  };
  let totalCount = 0;
  const total_ = await AccountstatementMaster.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'processedby',
        foreignField: '_id',
        as: 'processedby'
      }
    },
    {
      $unwind: {
        path: '$processedby',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $group: {
        _id: null,
        count: { $sum: 1 }
      }
    }
  ]);
  if (total_ && total_.length) {
    totalCount = total_[0].count
  }

  if (totalCount < params.page * params.pageSize) {
    params_ = {
      page: 0,
      pageSize: 10
    };
  } else {
    params_ = params;
  }

  const rdata = await AccountstatementMaster.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'accountstatement_flagged_trxes',
        localField: '_id',
        foreignField: 'master_id',
        as: 'flagged'
      }
    },
    {
      $unwind: {
        path: '$flagged',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: 'va_accountid._id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'va_accountid.org_userid',
        foreignField: '_id',
        as: 'organization'
      }
    },
    {
      $unwind: {
        path: '$organization',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'processedby',
        foreignField: '_id',
        as: 'processedby'
      }
    },
    {
      $unwind: {
        path: '$processedby',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $sort: sort
    },
    {
      $skip: params_.page * params_.pageSize
    },
    {
      $limit: params_.pageSize
    }
  ]);
  return {
    data: rdata,
    page: params_.page,
    limit: params_.pageSize,
    totalPages: totalCount / params_.pageSize,
    totalCount: totalCount
  };
};

export const getStatementMasterDashboardByPaginate = async (params: PagenationProps, user: any, query?: dashboardqueryType) => {
  let match: any = {};
  let ormatch: any = {};
  query.credit ? match.credit = Number(query.credit) : ''
  query.debit ? match.debit = Number(query.debit) : ''

  if (query.dateFrom) {
    match.valueDate = filterByDate(query.dateFrom, query.dateTo);
  }
  if (query.processedstatus !== 'all') {
    if (query.processedstatus == 'pending') {
      match.processedstatus = { $in: ['', 'processing'] }
    } else if (query.processedstatus == 'success') {
      match.processedstatus = 'processed'
    } else {
      match.processedstatus = { $in: ['declined', 'reversed'] }
    }
  }
  ormatch.transactionId = new RegExp(query.transactionId, 'i')
  if (!isSuperAdmin(user.permissionId._id) && user.isOrg) {
    if (isOrgAdmin(user.permissionId._id)) {
      console.log('isorgAdmin------------------------')
      let va_accounts = await VaultsVA.find({ org_userid: user._id })
      let va_ = await va_accounts.map(va_account => va_account._id)
      match['va_accountid'] = { $in: va_ }
    } else if (isOrgUser(user.permissionId._id)) {
      console.log('org_user------------------------------')
      const org_ = await ORGUser.findById(user._id)
      let va_accounts = await VaultsVA.find({ org_userid: org_.orguser_id })
      let va_ = await va_accounts.map(va_account => va_account._id)
      match['va_accountid'] = { $in: va_ }
    } else if (isOrgCustomer(user.permissionId._id)) {
      console.log('isOrgCustomer----------------------------------')
      let va_accounts = await VaultsVA.find({ org_customerid: user._id })
      let va_ = await va_accounts.map(va_account => va_account._id)
      match['va_accountid'] = { $in: va_ }
    }
  }

  let params_ = {
    page: 0,
    pageSize: 10
  };
  let totalCount = 0;

  const total = await AccountstatementMaster.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $group: {
        _id: null,
        count: { $sum: 1 }
      }
    }
  ])

  if (total && total.length) totalCount = total[0].count
  if (totalCount < params.page * params.pageSize) {
    params_ = {
      page: 0,
      pageSize: 10
    };
  } else {
    params_ = params;
  }

  const rdata = await AccountstatementMaster.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $skip: params_.page * params_.pageSize
    },
    {
      $limit: params_.pageSize
    }
  ])

  return {
    data: rdata,
    page: params_.page,
    limit: params_.pageSize,
    totalPages: totalCount / params_.pageSize,
    totalCount: totalCount
  }
}

export const exportStatementMaster = async (flag: string, user: any, timeZone: string) => {

  let ormatch: any = {}
  let match: any = {}
  if (user.isOrg) {
    ormatch["va_accountid.org_userid"] = objectId(user._id)
  }
  // const statement = await AccountstatementMaster.find().populate("va_accountid").populate("typeof_transactionid").populate("processedby");
  const statement = await AccountstatementMaster.aggregate([
    // {
    //   $match: match
    // },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: 'processedby',
        foreignField: '_id',
        as: 'processedby'
      }
    },
    {
      $unwind: {
        path: '$processedby',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
  ]);

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Transactions_${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >Date</th>';
      table += '<th >Value Date</th>';
      table += '<th >remitting_party_name</th>';
      table += '<th >Account Name</th>';
      table += '<th >Account number</th>';
      table += '<th >typeof_transaction</th>';
      table += '<th >debit</th>';
      table += '<th >credit</th>';
      table += '<th >runningBalance</th>';
      table += '<th >customer_reference</th>';
      table += '<th >transaction_reference</th>';
      table += '<th >customer_uetr</th>';
      table += '<th >Transcation Id</th>';
      table += '<th >Transaction Description 1</th>';
      table += '<th >Transaction Description 2</th>';
      table += '<th >remarks</th>';
      table += '<th >Processed Status</th>';
      table += '<th >Processedby</th>';
      table += '<th >processedDate</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + (dayjs.utc(row.date).tz(timeZone)).format('ddd MMM D YYYY') + '</td>';
        table += '<td>' + (dayjs.utc(row.valueDate).tz(timeZone)).format('ddd MMM D YYYY') + '</td>';
        table += '<td>' + row.remitting_party_name + '</td>';
        table += '<td>' + row.va_accountid?.name + '</td>';
        table += '<td>' + row.va_accountid?.accountNumber + '</td>';
        table += '<td>' + row.typeof_transactionid?.typeoftransaction + '</td>';
        table += '<td>' + row.debit + '</td>';
        table += '<td>' + row.credit + '</td>';
        table += '<td>' + row.runningBalance + '</td>';
        table += '<td>' + row.customer_reference + '</td>';
        table += '<td>' + row.transaction_reference + '</td>';
        table += '<td>' + row.customer_uetr + '</td>';
        table += '<td>' + row.transactionId + '</td>';
        table += '<td>' + row.trxDesp1 + '</td>';
        table += '<td>' + row.trxDesp2 + '</td>';
        table += '<td>' + row.remarks + '</td>';
        table += '<td>' + row.processedstatus + '</td>';
        table += '<td>' + row.processedby?.email + '</td>';
        table += '<td>' + row.processedDate ? new Date(row.processedDate).toDateString() : "" + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          Date: 'Date',
          "Value Date": 'Value Date',
          "remitting_party_name": 'remitting_party_name',
          "Account Name": 'Account Name',
          "Account Number": 'Account Number',
          typeof_transaction: 'typeof_transaction',
          debit: 'debit',
          credit: 'credit',
          runningBalance: 'runningBalance',
          customer_reference: 'customer_reference',
          transaction_reference: 'transaction_reference',
          customer_uetr: 'customer_uetr',
          "Transcation Id": 'Transcation Id',
          "Transaction Description 1": 'Transaction Description 1',
          "Transaction Description 2": 'Transaction Description 2',
          remarks: 'remarks',
          'Processed Status': 'Processed Status',
          'Processedby': 'Processedby',
          'processedDate': 'processedDate',
        }
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          Date: (dayjs.utc(row.date).tz(timeZone)).format('YYYY-MM-DD'),
          "Value Date": (dayjs.utc(row.valueDate).tz(timeZone)).format('YYYY-MM-DD'),
          "remitting_party_name": row.remitting_party_name,
          "Account Name": row.va_accountid?.name,
          "Account Number": row.va_accountid?.accountNumber,
          typeof_transaction: row.typeof_transactionid?.typeoftransaction,
          debit: row.debit,
          credit: row.credit,
          runningBalance: row.runningBalance,
          customer_reference: row.customer_reference,
          transaction_reference: row.transaction_reference,
          customer_uetr: row.customer_uetr,
          "Transcation Id": row.transactionId,
          "Transaction Description 1": row.trxDesp1,
          "Transaction Description 2": row.trxDesp2,
          remarks: row.remarks,
          'Processed Status': row.processedstatus,
          'Processedby': row.processedby?.email,
          'processedDate': row.processedDate && row.processedDate.length ? new Date(row.processedDate).toDateString() : "",
        });
      }
      filename = `Transactions_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const exportStatementMasterWithQuery = async (flag: string, query: { from: any, to: any, va_accountid: string }, user: any) => {

  let ormatch: any = {}
  let match: any = {
    va_accountid: objectId(query.va_accountid),
    status: 'processed'
  }

  if (!query.to) {
    query.to = query.from
  }

  if (query.from) {
    let from: any = new Date(query.from)
    let to: any = new Date(query.to)
    ormatch["master_id.date"] = filterByDate(from, to);
  }
  // ormatch['balance_history.type'] = 'new'

  const statement = await ClientLedgerTRX.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'organizationbillings',
        localField: 'billing_id',
        foreignField: '_id',
        as: 'billing_id'
      }
    },
    {
      $unwind: {
        path: '$billing_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_userid',
        foreignField: '_id',
        as: 'org_userid'
      }
    },
    {
      $unwind: {
        path: '$org_userid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'accountstatement_masters',
        localField: 'master_id',
        foreignField: '_id',
        as: 'master_id'
      }
    },
    {
      $unwind: {
        path: '$master_id',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-va-wallet-histories',
        localField: 'master_id._id',
        foreignField: 'master_id',
        as: 'balance_history'
      }
    },
    {
      $unwind: {
        path: '$balance_history',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'vaults-vas',
        localField: 'va_accountid',
        foreignField: '_id',
        as: 'va_accountid'
      }
    },
    {
      $unwind: {
        path: '$va_accountid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'typeoftrxes',
        localField: 'typeof_transactionid',
        foreignField: '_id',
        as: 'typeof_transactionid'
      }
    },
    {
      $unwind: {
        path: '$typeof_transactionid',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $lookup: {
        from: 'currencylists',
        localField: 'va_accountid.currency',
        foreignField: '_id',
        as: 'va_accountid_currency'
      }
    },
    {
      $unwind: {
        path: '$va_accountid_currency',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $match: ormatch
    },
    {
      $group: {
        _id: '$_id',
        id: { $first: '$_id' },
        master_id: { $first: '$master_id._id' },
        date: { $first: '$master_id.date' },
        valueDate: { $first: '$master_id.valueDate' },
        remitting_party_name: { $first: '$master_id.remitting_party_name' },
        customer_reference: { $first: '$master_id.customer_reference' },
        transaction_reference: { $first: '$master_id.transaction_reference' },
        customer_uetr: { $first: '$master_id.customer_uetr' },
        transactionId: { $first: '$master_id.transactionId' },
        remarks: { $first: '$master_id.remarks' },
        trxDesp1: { $first: '$master_id.trxDesp1' },
        processedstatus: { $first: '$master_id.processedstatus' },
        processedDate: { $first: '$master_id.processedDate' },
        trxDesp2: { $first: '$master_id.trxDesp2' },
        commission: { $first: '$commission' },
        name: { $first: '$va_accountid.name' },
        accountNumber: { $first: '$va_accountid.accountNumber' },
        currency: { $first: '$va_accountid_currency.currency' },
        postfix: { $first: '$postfix' },
        typeoftransaction: { $first: '$typeof_transactionid.typeoftransaction' },
        credit: { $first: '$credit' },
        debit: { $first: '$debit' },
        runningBalance: { $first: '$runningBalance' },
        feetype: { $first: '$feetype' },
        value: { $first: '$value' },
        sn: { $first: '$sn' },
        billing_id_name: { $first: '$billing_id.name' },
        accountBalance: { $first: '$accountBalance' },
        openingBalance: { $first: '$openingBalance' },
      }
    },
    {
      $sort: { master_id: -1 }
    }
  ])

  // statement.reverse();

  const list: any = await VaultsVA.aggregate([
    {
      $match: {
        _id: match.va_accountid
      }
    },
    {
      $lookup: {
        from: 'orgusers',
        localField: 'org_customerid',
        foreignField: '_id',
        as: 'org_customer'
      }
    },
    {
      $unwind: {
        path: '$org_customer',
        preserveNullAndEmptyArrays: true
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
        from: 'accountstatements',
        localField: 'accountNumber',
        foreignField: 'clientVANumber',
        as: 'statements'
      }
    },
    {
      $unwind: {
        path: '$statements',
        preserveNullAndEmptyArrays: true
      }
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
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$wallet',
        preserveNullAndEmptyArrays: true
      }
    },
  ]);

  let org_user: any = null

  if (!list.length) {
    return false
  }
  const vaitem: any = list[0]
  const availableBalance = vaitem.wallet ? vaitem.wallet.balance : 0

  if (isOrgCustomer(user.permissionId._id)) {
    console.log('-----------------------')
    org_user = await ORGUser.findById(user._id)
  } else {
    if (vaitem.orgusers) {
      console.log('exist......................')
      for (let i in vaitem.orgusers) {
        org_user = await ORGUser.findOne({ _id: i, isDelete: false, permissionId: { $in: [objectId(organizationUserPermisionId), objectId(organizationCustomerPermisionId)] } })
        if (org_user) {
          break;
        }
      }
    }
  }
  if (!org_user) {
    org_user = await ORGUser.findOne({ _id: vaitem.org_userid })
  }

  function convertDateFormat(dateString: any) {
    var date = new Date(dateString);
    var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var day = date.getDate();
    var month = monthNames[date.getMonth()];
    var year = date.getFullYear();
    var formattedDay = day.toString().padStart(2, '0');
    var formattedDate = formattedDay + '-' + month + '-' + year;
    return formattedDate;
  }

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `${vaitem.name}  ${vaitem.accountNumber}_${new Date().valueOf()}.pdf`;
      let accountDetailDiv = ''
      accountDetailDiv += "<div style='margin-bottom: 20px'><img src='http://localhost:3001/1732543403626.png' width='130px' height='50' alt='logo'><h3 style='position: absolute; right: 10px; top: 0px'>IBAN Account Statement</h3></div>"
      accountDetailDiv += `
        <table style='width:100%; font-size:13px; background-color: #E2E8F0; margin-bottom: 20px;'>
            <tbody style="border: 1px solid black; border-radius: 5px;">
                <tr>
                    <td style="padding: 5px; font-weight: bold; width: 25%">Account Number :</td>
                    <td style="padding: 5px; width: 25%">${vaitem.accountNumber} - ${vaitem.currency.currency}</td>
                    <td style="padding: 5px; font-weight: bold; width: 25%">Account Name :</td>
                    <td style="padding: 5px; width: 25%;">${vaitem.name}</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Product Type :</td>
                    <td style="padding: 5px;">MULTI CURRENCY ACCOUNT</td>
                    <td style="padding: 5px;"></td>
                    <td style="padding: 5px;"></td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Earmark Amount :</td>
                    <td style="padding: 5px;">0.00</td>
                    <td style="padding: 5px; font-weight: bold">Overdraft Limit :</td>
                    <td style="padding: 5px;">0.00</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Registered Address: </td>
                    <td style="padding: 5px;">${org_user.door_building_num}  ${org_user.address1}  ${org_user.address2}  ${Country.getCountryByCode(org_user.country_code).name} ${org_user.postal_code}</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Opening Balance :</td>
                    <td style="padding: 5px;">${statement.length > 0 && statement[statement.length - 1].openingBalance ? Number(statement[statement.length - 1].accountBalance).toFixed(2) : '0.00'}</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Ledger Balance: </td>
                    <td style="padding: 5px;">${availableBalance.toFixed(2)}</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Available Balance :</td>
                    <td style="padding: 5px;">${availableBalance.toFixed(2)}</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Statement as at : </td>
                    <td style="padding: 5px;">${convertDateFormat(query.from.split("GMT")[0].trim())}</td>
                    <td style="padding: 5px; font-weight: bold">To :	</td>
                    <td style="padding: 5px;">${convertDateFormat(query.to.split("GMT")[0].trim())}</td>
                </tr>
                <tr>
                    <td style="padding: 5px; font-weight: bold">Printed On: </td>
                    <td style="padding: 5px;">${dayjs(new Date()).format('DD-MMM-YYYY hh:mm:ss')}</td>
                </tr>
            </tbody>
        </table>
      `;
      let pdf_footer = `
      <div style="width: 100%; background-color: #E2E8F0; padding: 10px; margin-top: 20px;">
        <p>Statement as at : <span style="margin-left: 20px; margin-right: 70px;">${convertDateFormat(query.from.split("GMT")[0].trim())}</span>To :	<span style="margin-left: 20px; margin-right: 50px;">${convertDateFormat(query.to.split("GMT")[0].trim())}</span></p>
        <p>Printed On: <span style="margin: 0 68px;">${dayjs(new Date()).format('DD-MMM-YYYY hh:mm:ss')}</span></p>
      </div>`;

      if (!statement.length) {
        let table = ''
        table += accountDetailDiv
        table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
        table += '<tr>';
        table += '<th style="padding: 5px; font-weight: bold">Date</th>';
        table += '<th style="padding: 5px; font-weight: bold">Value Date</th>';
        table += '<th style="padding: 5px; font-weight: bold">Transaction Details</th>';
        table += '<th style="padding: 5px; font-weight: bold">Withdrawal</th>';
        table += '<th style="padding: 5px; font-weight: bold">Deposit</th>';
        table += '<th style="padding: 5px; font-weight: bold">Running Balance</th>';
        table += '</tr>';
        table += '</table>';
        table += `
          <div class="container" style="margin: auto; width: 100%; padding: 25px; margin-top: 20px;background-color: #E2E8F0;">
            <p style="text-align: center; font-size: 18px;">There were no statements during the specified period.</p>
          </div>`
        table += pdf_footer;
        await create_pdf_file(table, filename);
        return filename;
      }

      let table = '';
      table += accountDetailDiv;
      table += "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th style="padding: 5px;">Date</th>';
      table += '<th style="padding: 5px;">Value Date</th>';
      table += '<th style="padding: 5px;">Transaction Details</th>';
      table += '<th style="padding: 5px;">Withdrawal</th>';
      table += '<th style="padding: 5px;">Deposit</th>';
      table += '<th style="padding: 5px;">Running Balance</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td style="width: 15%">' + convertDateFormat(row.date) + '</td>';
        table += '<td style="width: 15%">' + convertDateFormat(row.valueDate) + '</td>';
        table += '<td style="width: 40%">' + (row.commission ? row.commission + '  ' : '') + row.trxDesp1 + '<br>' + row.transactionId + '<br>' + (!row.commission ? row.transaction_reference + '<br>' + row.trxDesp2 : '') + '</td>';
        table += '<td style="width: 10%">' + row.debit.toFixed(2) + '</td>';
        table += '<td style="width: 10%">' + row.credit.toFixed(2) + '</td>';
        table += '<td style="width: 10%">' + (row.accountBalance ? row.accountBalance.toFixed(2) : '0.00') + '</td>';
        table += '</tr>';
      });
      table += '</table>';

      table += pdf_footer;

      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      filename = `${vaitem.name}  ${vaitem.accountNumber}_${new Date().valueOf()}.csv`;

      if (!statement.length) {
        let rows: any = [];
        let rows1: any = [
          {
            "IBAN Account Statement :": `${vaitem.name} ${vaitem.accountNumber} - ${vaitem.currency.currency}`, "Registered Address: ": `${org_user.door_building_num}  ${org_user.address1}  ${org_user.address2}  ${Country.getCountryByCode(org_user.country_code).name}  ${org_user.postal_code}`, "Product Type :": "MULTI CURRENCY ACCOUNT", "Earmark Amount :": "0.00", "Overdraft Limit : ": "0.00", "printed on:": dayjs(new Date()).format('DD-MMM-YYYY hh:mm:ss'), "Statement as at :": convertDateFormat(query.from.split("GMT")[0].trim()), "Opening Balance :": `${statement.length > 0 && statement[statement.length - 1].openingBalance ? statement[statement.length - 1].accountBalance : 0}`, "Ledger Balance :": `${availableBalance}`, "Available Balance: ": availableBalance, "There were no statements during the specified period.": ``
          },
          { "Statement as at :": "To :" },
          { "Statement as at :": convertDateFormat(query.to.split("GMT")[0].trim()) },
        ];
        await create_csv_file_1(rows, rows1, filename);
        return filename;
      }

      let rows: any = [
        {
          Date: 'Date',
          "Value Date": 'Value Date',
          "Transaction Description 1": 'Transaction Description 1',
          "Transaction Description 2": 'Transaction Description 2',
          "Withdrawal": 'Withdrawal',
          "Deposit": 'Deposit',
          "Running Balance": 'Running Balance',
        },
      ];
      for (let i in statement) {
        let row: any = statement[i]
        rows.push({
          Date: convertDateFormat(row.date).toString(),
          "Value Date": convertDateFormat(row.valueDate).toString(),
          "Transaction Description 1": row.trxDesp1,
          "Transaction Description 2": row.trxDesp2,
          "Withdrawal": row.debit,
          "Deposit": row.credit,
          "Running Balance": (row.accountBalance ? row.accountBalance.toFixed(2) : '0'),
        });
      }
      let rows1: any = [
        { "IBAN Account Statement :": `${vaitem.name} ${vaitem.accountNumber} - ${vaitem.currency.currency}`, "Registered Address: ": `${org_user.door_building_num}  ${org_user.address1} ${org_user.address2}  ${Country.getCountryByCode(org_user.country_code).name}  ${org_user.postal_code}`, "Product Type: ": "MULTY CURRENCY ACCOUNT", "Earmark Amount :": "0.00", "Overdraft Limit : ": "0.00", "printed on:": dayjs(new Date()).format('DD-MMM-YYYY hh:mm:ss'), "Statement as at :": convertDateFormat(query.from.split("GMT")[0].trim()), "Opening Balance :": `${statement.length > 0 && statement[statement.length - 1].openingBalance ? statement[statement.length - 1].accountBalance : 0}`, "Ledger Balance :": `${availableBalance}`, "Available Balance : ": availableBalance },
        { "Statement as at :": "To :" },
        { "Statement as at :": convertDateFormat(query.to.split("GMT")[0].trim()) },
      ];

      await create_csv_file_1(rows, rows1, filename);
      break;
  }
  return filename;
};

export const updateMasterStatement = async (param: Partial<IAccountstatementMaster>) => {
  param.processedstatus !== 'processing' ? param.isupdated = true : ''
  return await AccountstatementMaster.findByIdAndUpdate(param.id, { ...param }, {
    new: true
  });
};

export const updateMasterStatementInvoiceFile = async (master_id: string, filename: string) => {
  return await AccountstatementMaster.findByIdAndUpdate(master_id, { invoice_filename: filename }, {
    new: true
  });
};

export const createMasterStatement = async (params: Partial<IAccountstatementMaster>): Promise<IAccountstatementMaster | false> => {
  if (await AccountstatementMaster.isTrxDesp2Taken(params.trxDesp2)) {
    return false;
  }
  return await AccountstatementMaster.create(params);
};

export const getWalletbalancebyvaaccountid = async (va_accountid: any) => {
  const item = await AccountstatementMaster.findOne().sort({ no: -1 })
  return item ? item.runningBalance : 0
}

export const deleteMasterStatement = async (id: string) => {
  return await AccountstatementMaster.findByIdAndDelete(id);
};

export const ProcessMasterStatement = async (
  { billing_id, master_id, user, nocommission, feetype, float, fixed }:
    { nocommission: boolean, billing_id: string, master_id: string, user: any, feetype: string, float: number, fixed: number }) => {
  const masteritem: any = await AccountstatementMaster.findById(master_id).populate("typeof_transactionid")
  const billingitem: any = await OrgBillingModel.findById(billing_id)
  const vaultsitem = await VaultsVA.findById(masteritem.va_accountid)
  const walletitem = await VaultsVaWallet.findOne({ valultsva_id: masteritem.va_accountid })
  let openingBalance = walletitem ? walletitem.balance : 0
  if (masteritem && billingitem && vaultsitem) {
    // if (await ClientLedgerTRX.findOne({ master_id, status: 'processing' })) await ClientLedgerTRX.findOneAndDelete({ master_id, status: 'processing' })
    let old_runningbalance = 0
    let upamt = 0
    let upamt_ = 0
    let last_balance = 0
    let percentage = Number(float)
    const typeTrxLabel = masteritem.typeof_transactionid.typeoftransaction
    const remiteitem = await get_balance_bank_db(vaultsitem.bankpd_id)
    old_runningbalance = remiteitem
    last_balance = remiteitem
    let row: any = {
      master_id,
      billing_id,
      org_userid: vaultsitem.org_userid,
      va_accountid: masteritem.va_accountid,
      typeof_transactionid: masteritem.typeof_transactionid,
      subtrx_id: getRandomDigit() + generateOnlyLetterRandomString(5),
      feetype: feetype.split(',')[0].trim() + ' ' + Number(float) + ' - ' + feetype.split(',')[1].trim() + ' ' + Number(fixed),
      openingBalance,
      status: 'processed',
    }
    let row_: any = { ...row }
    if (nocommission) {
      if (masteritem.credit && masteritem.credit > 0) {
        upamt_ = masteritem.credit
        let updateAccountBalance = await balance_update(upamt_, masteritem.va_accountid as any, last_balance)
        row_ = {
          ...row_,
          "credit": masteritem.credit,
          "debit": 0,
          "runningBalance": old_runningbalance + masteritem.credit,
          "accountBalance": updateAccountBalance.balance,
          "fixed_fee": 0,
          "percentage_fee": 0,
          "total_fee": 0,
          "type": "old"
          // sn: getUniqueDigit()
        }
        let isExist = await ClientLedgerTRX.findOneAndUpdate({ master_id: row.master_id }, row_, { new: true })
        !isExist ? await ClientLedgerTRX.create({ ...row_, sn: getUniqueDigit() }) : ''
        await VaultsVaWalletHistory.findOneAndUpdate({ master_id: row.master_id, billing_id, org_userid: row.org_userid, type: "old" }, row_, { upsert: true, new: true })
      } else if (masteritem.debit && masteritem.debit > 0) {
        upamt_ = masteritem.debit
        let updateAccountBalance = await balance_update(upamt_ * -1, masteritem.va_accountid as any, last_balance)
        row_ = {
          ...row_,
          "credit": 0,
          "debit": masteritem.debit,
          "runningBalance": old_runningbalance - masteritem.debit,
          "accountBalance": updateAccountBalance.balance,
          "fixed_fee": 0,
          "percentage_fee": 0,
          "total_fee": 0,
          "type": "old"
          // sn: getUniqueDigit()
        }
        let isExist = await ClientLedgerTRX.findOneAndUpdate({ master_id: row.master_id }, row_, { new: true })
        !isExist ? await ClientLedgerTRX.create({ ...row_, sn: getUniqueDigit() }) : ''
        await VaultsVaWalletHistory.findOneAndUpdate({ master_id: row.master_id, billing_id, org_userid: row.org_userid, type: "old" }, row_, { upsert: true, new: true })
      }
    } else {
      // if (typeTrxLabel === "REMITTANCE ITT" || typeTrxLabel === "CHARGES ITT" || typeTrxLabel === "ITT CHARGES" || (typeTrxLabel == 'Manual' && masteritem.credit > 0)) {
      if (masteritem.credit && masteritem.credit > 0) {
        const ITT_commission = (percentage * masteritem.credit / 100) + Number(fixed)
        upamt = masteritem.credit
        upamt_ = ITT_commission
        let updateAccountBalance = await balance_update(upamt, masteritem.va_accountid as any, last_balance)
        let updateAccountBalance1 = await balance_update(upamt_ * -1, masteritem.va_accountid as any, last_balance)
        row = {
          ...row,
          "credit": 0,
          "debit": ITT_commission,
          "runningBalance": old_runningbalance + masteritem.credit - ITT_commission,
          "accountBalance": updateAccountBalance1.balance,
          "fixed_fee": Number(fixed),
          "percentage_fee": Number(percentage * masteritem.credit / 100),
          "total_fee": Number(ITT_commission),
          "openingBalance": updateAccountBalance.balance,
          "type": 'new',
          "commission": 'Remittance Fee',
          sn: getUniqueDigit()
        }
        row_ = {
          ...row_,
          "credit": masteritem.credit,
          "debit": 0,
          "runningBalance": old_runningbalance + masteritem.credit,
          "accountBalance": updateAccountBalance.balance,
          "fixed_fee": 0,
          "percentage_fee": 0,
          "total_fee": 0,
          "type": "old"
          // sn: getUniqueDigit(),
        }
        let isExist = await ClientLedgerTRX.findOneAndUpdate({ master_id: row.master_id }, row_, { new: true })
        !isExist ? await ClientLedgerTRX.create({ ...row_, sn: getUniqueDigit() }) : ''
        ITT_commission > 0 ? await ClientLedgerTRX.create(row) : ''
        await VaultsVaWalletHistory.findOneAndUpdate({ master_id: row.master_id, billing_id, org_userid: row.org_userid }, row_, { upsert: true, new: true })
        ITT_commission > 0 ? await VaultsVaWalletHistory.findOneAndUpdate({ master_id: row.master_id, billing_id, org_userid: row.org_userid, type: "new" }, row, { upsert: true, new: true }) : ''
      } else if (masteritem.debit && masteritem.debit > 0) {
        const OTT_commission = (percentage * masteritem.debit / 100) + Number(fixed)
        upamt = masteritem.debit
        upamt_ = OTT_commission
        let updateAccountBalance = await balance_update(upamt * -1, masteritem.va_accountid as any, last_balance)
        let updateAccountBalance1 = await balance_update(upamt_ * -1, masteritem.va_accountid as any, last_balance)
        row = {
          ...row,
          "credit": 0,
          "debit": OTT_commission,
          "runningBalance": old_runningbalance + masteritem.debit - OTT_commission,
          "accountBalance": updateAccountBalance1.balance,
          "fixed_fee": Number(fixed),
          "percentage_fee": Number(percentage * masteritem.debit / 100),
          "total_fee": OTT_commission,
          "openingBalance": updateAccountBalance1.balance,
          "type": 'new',
          "commission": 'Remittance Fee',
          sn: getUniqueDigit()
        }
        row_ = {
          ...row_,
          "credit": 0,
          "debit": masteritem.debit,
          "runningBalance": old_runningbalance + masteritem.debit,
          "accountBalance": updateAccountBalance.balance,
          "fixed_fee": 0,
          "percentage_fee": 0,
          "total_fee": 0,
          "type": "old"
          // sn: getUniqueDigit()
        }
        let isExist = await ClientLedgerTRX.findOneAndUpdate({ master_id: row.master_id }, row_, { new: true })
        !isExist ? await ClientLedgerTRX.create({ ...row_, sn: getUniqueDigit() }) : ''
        OTT_commission > 0 ? await ClientLedgerTRX.create(row) : ''
        await VaultsVaWalletHistory.findOneAndUpdate({ master_id: row.master_id, billing_id, org_userid: row.org_userid }, row_, { upsert: true, new: true })
        OTT_commission > 0 ? await VaultsVaWalletHistory.findOneAndUpdate({ master_id: row.master_id, billing_id, org_userid: row.org_userid, type: "new" }, row, { upsert: true, new: true }) : ''
      }
    }
    let query = {}
    !masteritem.valueDate ? query = { valueDate: new Date() } : {}
    await AccountstatementMaster.findOneAndUpdate({ _id: master_id }, { ...query, processedby: user._id, processedstatus: "processed", processedDate: new Date(), isupdated: true })
    return true
  } else {
    return false
  }
};

export const createClientLedgerTRX = async (master_id: any) => {
  const masteritem: any = await AccountstatementMaster.findById(master_id).populate("typeof_transactionid")
  const vaultsitem = await VaultsVA.findById(masteritem.va_accountid)
  const row = {
    master_id,
    org_userid: vaultsitem.org_userid,
    va_accountid: masteritem.va_accountid,
    typeof_transactionid: masteritem.typeof_transactionid,
    credit: masteritem.credit,
    debit: masteritem.debit,
    runningBalance: masteritem.runningBalance,
    feetype: '',
    // type: 'old',
    sn: getUniqueDigit(),
    status: 'processing'
  }
  const result = await ClientLedgerTRX.create(row)
  if (result) return true
  else return false
}

export const deleteClientLedgerTRX = async (master_id: any) => {
  if (await ClientLedgerTRX.findOne({ master_id })) {
    return await ClientLedgerTRX.findOneAndDelete({ master_id })
  } else return true
}

export const updateClientLedgerTRX = async (master_id: any, params: any, status: any) => {
  ClientLedgerTRX.findOneAndUpdate({ master_id }, { ...params, status })
  return true
}

export const get_balance_bank_db = async (bankpd_id: Types.ObjectId) => {
  const vabankpd = await VaultsVA.aggregate([
    {
      $match: { bankpd_id: (bankpd_id) }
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
    },
    {
      $lookup: {
        from: 'vaults-va-wallets',
        localField: '_id',
        foreignField: 'valultsva_id',
        as: 'wallet'
      }
    },
    {
      $unwind: {
        path: '$wallet',
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $group: {
        _id: '$bankpd_id._id',
        balance: { $sum: '$wallet.balance' },
        bank: { $first: '$bankpd_id.bank_name' },
        prefix: { $first: '$bankpd_id.prefix' },
        correspondent_bank: { $first: '$bankpd_id.correspondent_bank' },
        branch: { $first: '$bankpd_id.branch' },
        correspondent_swift: { $first: '$bankpd_id.correspondent_swift' },
        bankAddress: { $first: '$bankpd_id.bank_address' },
        bankpdname: { $first: '$bankpd_id.bank_name' },
        swift: { $first: '$bankpd_id.swift_code' },
        bankpd_id: { $first: '$bankpd_id._id' },
      }
    },
  ]);
  let bal = 0
  if (vabankpd && vabankpd.length) {
    bal = vabankpd[0].balance
  } else {

  }
  return bal
}