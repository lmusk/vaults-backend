import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import { getIndiatime } from '../utils/time';
import preMiddleware from '../utils/pre-middleware';

export interface ICheckout extends Document {
  checkout_id: string;
  wallet_id: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ICheckoutModel extends Model<ICheckout> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<ICheckout>>;
}

const checkoutSchema = new mongoose.Schema<ICheckout, ICheckoutModel>({
  checkout_id: {
    required: true,
    type: String
  },
  wallet_id: {
    required: true,
    type: String
  },
  amount: {
    required: true,
    type: Number,
    default: 0
  },
  currency: {
    required: true,
    type: String
  },
  status: {
    required: true,
    type: String,
    default: 'CREATED'
  },
  createdAt: {
    type: Date,
    required: false
  },
  updatedAt: {
    type: Date,
    required: false
  }
});

// add plugin that converts mongoose to json
checkoutSchema.plugin(toJSON);

// add plugin that converts mongoose to json
checkoutSchema.plugin(paginate);

checkoutSchema.pre<ICheckout>('save', async function (next): Promise<void> {
  // this.createdAt = getIndiatime();
  // this.updatedAt = getIndiatime();
  next();
});

export const Checkout = mongoose.model<ICheckout, ICheckoutModel>(
  'checkout',
  preMiddleware(checkoutSchema)
);
