import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface Payouttrx_RemitProType extends Document {
  trxId: string; // PSP name
  trxTotalAmount: number; // PSP name
  trxRates: number; // PSP name
  trxNumber: string; // PSP name
  code: string; // PSP name
  status: string;
  mtcn: string;
  externalTransactionId: string;
  WalletTransactionId: string;
  pspName: string; // PSP name
  integrationType:string
  type: string;
  referenceId: string;
  bankCode: string;
  bankAccountNumber: string;
  remarks: string;
  amount: number;
  remittanceSenderId: any;
  remittanceRecipientId: any;
  sourceOfFundId: string;
  purposeOfFundId: string;
  cashier: string;
  callbackUrl: string;
  request_ip: string;
  createdAt: string;
  updatedAt: string;
}

interface Payouttrx_RemitProModel extends Model<Payouttrx_RemitProType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<Payouttrx_RemitProType>>;
}

const Payouttrx_RemitProSchema = new mongoose.Schema<
  Payouttrx_RemitProType,
  Payouttrx_RemitProModel
>(
  {
    trxId: {
      type: String,
      required: true
    },
    trxTotalAmount: {
      type: Number,
      required: true
    },
    trxRates: {
      type: Number,
      required: true
    },
    trxNumber: {
      type: String,
      required: true
    },
    code: {
      type: String,
      required: true
    },
    status: {
      type: String,
      required: true
    },
    mtcn: {
      type: String,
      required: true
    },
    pspName: {
      required: true,
      type: String
    },
    integrationType: {
      required: true,
      type: String
    },
    type: {
      required: true,
      type: String,
      default: 'CASH_TO_ACCOUNT'
    },
    referenceId: {
      required: true,
      type: String
    },
    bankCode: {
      required: true,
      type: String
    },
    bankAccountNumber: {
      required: true,
      type: String
    },
    remarks: {
      required: true,
      type: String
    },
    amount: {
      required: true,
      type: Number
    },
    remittanceSenderId: {
      type: Schema.Types.ObjectId,
      ref: 'payouttrx_remitPro_senders',
      required: true
    },
    remittanceRecipientId: {
      type: Schema.Types.ObjectId,
      ref: 'payouttrx_remitPro_recipients',
      required: true
    },
    sourceOfFundId: {
      required: true,
      type: String
    },
    purposeOfFundId: {
      required: true,
      type: String
    },
    cashier: {
      required: true,
      type: String,
      default: 'vaultsdevc'
    },
    externalTransactionId: {
      required: true,
      type: String
    },
    WalletTransactionId: {
      required: true,
      type: String
    },
    request_ip: {
      required: true,
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
Payouttrx_RemitProSchema.plugin(toJSON);
Payouttrx_RemitProSchema.plugin(paginate);

export const Payouttrx_RemitPro = mongoose.model<
  Payouttrx_RemitProType,
  Payouttrx_RemitProModel
>('payouttrx_remitPros', preMiddleware(Payouttrx_RemitProSchema));
