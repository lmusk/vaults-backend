import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { BillingStatus, BillingStatuslist } from '../config/status';
import preMiddleware from '../utils/pre-middleware';

export interface IPaymentbillinghistory extends Document {
  orderId: string;
  status: string;
  userid: Schema.Types.ObjectId;
  amount: Number;
}

interface IPaymentbillinghistoryModel extends Model<IPaymentbillinghistory> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IPaymentbillinghistory>>;
}

const paymentbillinghistorySchema = new mongoose.Schema<
  IPaymentbillinghistory,
  IPaymentbillinghistoryModel
>(
  {
    orderId: {
      required: true,
      type: String
    },
    status: {
      type: String,
      enum: BillingStatuslist,
      default: BillingStatus.Pending
    },
    userid: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'players'
    },
    amount: {
      required: true,
      type: Number
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
paymentbillinghistorySchema.plugin(toJSON);

// add plugin that converts mongoose to json
paymentbillinghistorySchema.plugin(paginate);

export const Paymentbillinghistory = mongoose.model<
  IPaymentbillinghistory,
  IPaymentbillinghistoryModel
>('paymentbillinghistory', preMiddleware(paymentbillinghistorySchema));
