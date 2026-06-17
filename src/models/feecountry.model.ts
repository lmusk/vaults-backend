import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IFeeCountry extends Document {
  name: string;
}

interface IFeeCountryModel extends Model<IFeeCountry> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IFeeCountry>>;
}

const feecountrySchema = new mongoose.Schema<IFeeCountry, IFeeCountryModel>({
  name: {
    required: true,
    type: String
  }
});

// add plugin that converts mongoose to json
feecountrySchema.plugin(toJSON);

// add plugin that converts mongoose to json
feecountrySchema.plugin(paginate);

export const FeeCountryModel = mongoose.model<IFeeCountry, IFeeCountryModel>(
  'feecountry',
  preMiddleware(feecountrySchema)
);
