import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface ITypeofTrx extends Document {
  typeoftransaction: string;
  order: number;
}

interface ITypeoftrxModel extends Model<ITypeofTrx> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<ITypeofTrx>>;
}

const typeoftrxSchema = new mongoose.Schema<ITypeofTrx, ITypeoftrxModel>(
  {
    typeoftransaction: {
      required: true,
      type: String
    },
    order: {
      required: true,
      type: Number
    },
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
typeoftrxSchema.plugin(toJSON);

// add plugin that converts mongoose to json
typeoftrxSchema.plugin(paginate);

export const TypeOfTrx = mongoose.model<ITypeofTrx, ITypeoftrxModel>(
  'typeoftrx',
  preMiddleware(typeoftrxSchema)
);
