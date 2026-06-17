import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface ICurrency extends Document {
  currency: string;
  icon: string;
  order: number;
}

interface ICurrencyModel extends Model<ICurrency> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<ICurrency>>;
}

const currencySchema = new mongoose.Schema<ICurrency, ICurrencyModel>(
  {
    currency: {
      required: true,
      type: String
    },
    order: {
      required: true,
      type: Number
    },
    icon: {
      required: false,
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
currencySchema.plugin(toJSON);

// add plugin that converts mongoose to json
currencySchema.plugin(paginate);

export const CurrencyList = mongoose.model<ICurrency, ICurrencyModel>(
  'currencylist',
  preMiddleware(currencySchema)
);
