import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IPaymentbillingconf extends Document {
  paymentconf: object;
  name: string;
}

interface IPaymentbillingconfModel extends Model<IPaymentbillingconf> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IPaymentbillingconf>>;
}

const paymentbillingconfSchema = new mongoose.Schema<
  IPaymentbillingconf,
  IPaymentbillingconfModel
>(
  {
    name: {
      required: true,
      type: String
    },
    paymentconf: {
      required: true,
      type: Object
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
paymentbillingconfSchema.plugin(toJSON);

// add plugin that converts mongoose to json
paymentbillingconfSchema.plugin(paginate);

export const Paymentbillingconf = mongoose.model<
  IPaymentbillingconf,
  IPaymentbillingconfModel
>('paymentbillingconf', preMiddleware(paymentbillingconfSchema));
