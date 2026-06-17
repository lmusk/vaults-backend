import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface PayouttrxConnecxType extends Document {
  pspName: string;
  integrationType: string;
  accountNumber: string;
  txnId: string;
  status: string;
  txnResultCode: string;
  sending_amount: string;
  processedAmount: string;
  paymentRef: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  bankCode: string;
  recipientAccountNumber: string;
  request_ip: string;
  createdAt: string;
  updatedAt: string;
  type: string;
}

interface PayouttrxConnecxModel extends Model<PayouttrxConnecxType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<PayouttrxConnecxType>>;
}

const PayouttrxConnecxSchema = new mongoose.Schema<
  PayouttrxConnecxType,
  PayouttrxConnecxModel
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
    accountNumber: {
      required: true,
      type: String
    },
    txnId: {
      required: true,
      type: String
    },
    status: {
      required: true,
      type: String
    },
    txnResultCode: {
      required: true,
      type: String
    },
    processedAmount: {
      required: true,
      type: String
    },
    sending_amount: {
      required: true,
      type: String
    },
    paymentRef: {
      required: true,
      type: String
    },
    firstName: {
      required: true,
      type: String
    },
    lastName: {
      required: true,
      type: String
    },
    email: {
      required: true,
      type: String
    },
    phoneNumber: {
      required: true,
      type: String
    },
    bankCode: {
      required: true,
      type: String
    },
    recipientAccountNumber: {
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
PayouttrxConnecxSchema.plugin(toJSON);
PayouttrxConnecxSchema.plugin(paginate);

export const Payouttrx_Connecx = mongoose.model<
  PayouttrxConnecxType,
  PayouttrxConnecxModel
>('payouttrx_connecx', preMiddleware(PayouttrxConnecxSchema));
