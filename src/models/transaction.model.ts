import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import { getIndiatime } from '../utils/time';
import preMiddleware from '../utils/pre-middleware';

export interface ITransaction extends Document {
  currency: string;
  amount: number;
  fromAccount: Types.ObjectId;
  toAccount: Types.ObjectId;
  status: string;
  trxId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ITransactionModel extends Model<ITransaction> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<ITransaction>>;
}

const transactionSchema = new mongoose.Schema<ITransaction, ITransactionModel>({
  currency: {
    required: true,
    type: String
  },
  amount: {
    required: true,
    type: Number,
    default: 0
  },

  fromAccount: {
    type: Schema.Types.ObjectId,
    ref: 'vaccounts',
    required: true
  },
  toAccount: { type: Schema.Types.ObjectId, ref: 'vaccounts', required: true },

  status: {
    required: true,
    type: String,
    default: 'pending'
  },
  trxId: {
    required: true,
    type: String,
    default: ''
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
transactionSchema.plugin(toJSON);

// add plugin that converts mongoose to json
transactionSchema.plugin(paginate);

transactionSchema.pre<ITransaction>('save', async function (next): Promise<void> {
  // this.createdAt = getIndiatime();
  // this.updatedAt = getIndiatime();
  next();
});

export const Transaction = mongoose.model<ITransaction, ITransactionModel>(
  'transactions',
  preMiddleware(transactionSchema)
);
