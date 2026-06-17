import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IFeePricing extends Document {
  servicename: string;
  methodname: string;
  countryId: Types.ObjectId;
  note: string;
}

interface IFeePricingModel extends Model<IFeePricing> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IFeePricing>>;
}

const feepricingSchema = new mongoose.Schema<IFeePricing, IFeePricingModel>({
  servicename: {
    required: true,
    type: String
  },
  methodname: {
    required: true,
    type: String
  },
  countryId: {
    type: Schema.Types.ObjectId,
    ref: 'feecountry',
    required: true
  },
  note: {
    type: String
  }
});

// add plugin that converts mongoose to json
feepricingSchema.plugin(toJSON);

// add plugin that converts mongoose to json
feepricingSchema.plugin(paginate);

export const FeePricingModel = mongoose.model<IFeePricing, IFeePricingModel>(
  'feepricing',
  preMiddleware(feepricingSchema)
);
