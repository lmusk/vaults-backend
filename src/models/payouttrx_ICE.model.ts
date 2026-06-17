import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface PayouttrxType_ICE extends Document {
  currency: Types.ObjectId; //currency object
  pspName: string; // PSP name
  pspTransferType: string; //PSP Transfer type
  remittanceDateTime: Date; //Remittance DateTime
  merchantRefNumber: string; //Merchant Ref Number
  amountTransferred: Number; //Amount Transferred
  transferType: string; //Transfer Type
  transactionID: string; //Transaction ID
  bankRefNumber: string; //Bank Ref Number
  bankAccountHolderName: string; //Bank Account Holder Name
  bankAccountNumber: string; //Bank Account Number
  bankIFSCCode: string; //Bank IFSC Code
  bankBankName: string; //Bank Bank Name
  bankBranchName: string; //Bank Branch Name
  status: string; //Status
  error: string; //Error
  request_ip: string; //Request Ip
  createdAt: string;
  type: string;
  checkedAt: Date;
  filename: string;
  balance: string;
  emailAddress: string;
  mobileNumber: string;
  payeeName: string;
  toUpi: string;
  // callbackTxnId: string;
  // originalCallbackTxnId: string;
}

interface PayouttrxModel_ICE extends Model<PayouttrxType_ICE> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<PayouttrxType_ICE>>;
}

const PayouttrxSchema_ICE = new mongoose.Schema<
  PayouttrxType_ICE,
  PayouttrxModel_ICE
>(
  {
    balance: {
      type: String
    },
    currency: {
      type: Schema.Types.ObjectId,
      ref: 'currencylist',
      required: true
    },
    pspName: {
      //Merchant Client ID
      default: '',
      type: String
    },
    pspTransferType: {
      //Merchant Client ID
      default: '',
      type: String
    },
    remittanceDateTime: {
      //Remittance DateTime
      // required: true,
      type: Date,
      default: Date.now()
    },
    merchantRefNumber: {
      //Merchant Ref Number
      type: String,
      default: ''
      // default: getRandomDigit().toString()
    },
    amountTransferred: {
      //Amount Transferred
      default: 0,
      type: Number
    },
    transferType: {
      //Transfer Type
      default: '',
      enum: ['IMPS', 'NEFT'],
      type: String
    },
    transactionID: {
      //Transaction ID
      default: '',
      type: String
    },
    bankRefNumber: {
      //Bank Ref Number
      // required: true,
      default: '',
      type: String
    },
    bankAccountHolderName: {
      //Bank Account Holder Name
      default: '',
      type: String
    },
    bankAccountNumber: {
      //Bank Account Number
      default: '',
      type: String
    },
    bankIFSCCode: {
      //Bank IFSC Code
      default: '',
      type: String
    },
    bankBankName: {
      //Bank Bank Name
      required: true,
      type: String
    },
    bankBranchName: {
      //Bank Branch Name
      required: true,
      type: String
    },
    status: {
      //Status
      required: true,
      type: String,
      enum: ['PROCESSING', 'FAILED', 'SUCCESS']
    },
    type: {
      //Status
      required: true,
      type: String,
      enum: ['BulkUpload-Payout', 'Single-Payout']
    },
    error: {
      //Error
      default: '',
      type: String
    },
    request_ip: {
      //Request Ip
      required: true,
      type: String
    },
    checkedAt: {
      type: Date
    },
    filename: {
      type: String
    },
    emailAddress: {
      type: String
    },
    mobileNumber: {
      type: String
    },
    payeeName: {
      type: String
    },
    toUpi: {
      type: String,
      required: true
    },
    // callbackTxnId: {
    //   type: String
    // },
    // originalCallbackTxnId: {
    //   type: String
    // }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
PayouttrxSchema_ICE.plugin(toJSON);
PayouttrxSchema_ICE.plugin(paginate);

export const Payouttrx_ICE = mongoose.model<
  PayouttrxType_ICE,
  PayouttrxModel_ICE
>('payouttrx_ice', preMiddleware(PayouttrxSchema_ICE));
