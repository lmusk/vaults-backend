import mongoose, { Document, Model, Schema } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getIndiatime } from '../utils/time';
import { getRandomDigit } from '../utils/library';

export interface ITransferlimit extends Document {
  pspName: string;
  minLimit: number;
  maxLimit: number;
  createdAt: string;
  updatedAt: string;
}

interface TransferlimitModel extends Model<ITransferlimit> {
  paginate: (filter: object, options?: object) => Promise<Pagination<ITransferlimit>>;
}

const limitSchema = new mongoose.Schema<ITransferlimit, TransferlimitModel>(
  {
    pspName: {
      required: true,
      type: String,
    },
    minLimit: {
      type: Number,
      required: true,
      default: 0
    },
    maxLimit: {
      type: Number,
      required: true,
      default: 0
    }
  },  
  { timestamps: true }
);

// add plugin that converts mongoose to json
// limitSchema.plugin(toJSON);
limitSchema.plugin(paginate);

// limitSchema.pre<ITransferlimit>('save', async function (next): Promise<void> {
//   this.createdAt = getIndiatime();
//   this.updatedAt = getIndiatime();
//   next();
// });
export const TransferLimit = mongoose.model<ITransferlimit, TransferlimitModel>('transferlimits', limitSchema);
