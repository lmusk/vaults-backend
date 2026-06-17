import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface PayouttrxDigit9Type extends Document {
  pspName: string; // PSP name
  integrationType: string;
  remittance_code: string;
  senderCustomer: any;
  sendingAmount: number;
  source_of_income: string;
  purpose_of_txn: string;
  service_type: string;
  senderIdType: string;
  senderIdNumber: string;
  receiver_name: string;
  receiver_nationality: string;
  receiverIdType: string;
  receiverIdNumber: string;
  receiver_town: string;
  bank_iso_code: string;
  bank_iban: string;
  status: string;
  substatus: string;
  transaction_ref_number: string;
  expires_at_gmt: Date;
  request_ip: string;
  type: string;
  createdAt: string;
  updatedAt: string;
}

interface PayouttrxDigit9Model extends Model<PayouttrxDigit9Type> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<PayouttrxDigit9Type>>;
}

const PayouttrxDigit9Schema = new mongoose.Schema<
  PayouttrxDigit9Type,
  PayouttrxDigit9Model
>(
  {
    pspName: {
      required: true,
      type: String
    },
    integrationType: {
      required: true,
      type: String
    },
    remittance_code: {
      required:true,
      type: String
    },
    senderCustomer: {
      type: Types.ObjectId,
      ref: 'users',
      required: true
    },
    sendingAmount: {
      required: true,
      default: 0,
      type: Number
    },
    source_of_income: {
      required: true,
      default: '',
      type: String
    },
    purpose_of_txn: {
      required: true,
      default: '',
      type: String
    },
    service_type: {
      required: true,
      default: '',
      type: String
    },
    senderIdType: {
      required: true,
      default: '',
      type: String
    },
    senderIdNumber: {
      required: true,
      type: String
    },
    receiver_name: {
      required: true,
      type: String
    },
    receiver_nationality: {
      required: true,
      default: 'RU',
      type: String
    },
    receiverIdType: {
      required: true,
      type: String
    },
    receiverIdNumber: {
      required: true,
      type: String
    },
    receiver_town: {
      required: true,
      type: String
    },
    bank_iso_code: {
      required: true,
      type: String
    },
    bank_iban: {
      required: true,
      type: String
    },
    status: {
      required: true,
      type: String
    },
    expires_at_gmt: {
      required: true,
      type: Date
    },
    substatus: {
      required: true,
      type: String
    },
    transaction_ref_number: {
      required: true,
      type: String
    },
    request_ip: {
      required: true,
      type: String
    },
    type: {
      required: true,
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
PayouttrxDigit9Schema.plugin(toJSON);
PayouttrxDigit9Schema.plugin(paginate);

export const PayouttrxDigit9 = mongoose.model<
  PayouttrxDigit9Type,
  PayouttrxDigit9Model
>('payouttrxdigt9', preMiddleware(PayouttrxDigit9Schema));
