import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IFeeMapping extends Document {
  playerId: Types.ObjectId;
  pricingId: Types.ObjectId;
  fixedFee: number;
  percentFee: number;
  percentUnit: string;
}

interface IFeeMappingModel extends Model<IFeeMapping> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IFeeMapping>>;
}

const feemappingSchema = new mongoose.Schema<IFeeMapping, IFeeMappingModel>({
  playerId: {
    type: Schema.Types.ObjectId,
    ref: 'players',
    required: true
  },
  pricingId: {
    type: Schema.Types.ObjectId,
    ref: 'feepricing',
    required: true
  },
  fixedFee: {
    type: Number,
    required: true
  },
  percentFee: {
    type: Number,
    required: true
  }
});

// add plugin that converts mongoose to json
feemappingSchema.plugin(toJSON);

// add plugin that converts mongoose to json
feemappingSchema.plugin(paginate);

export const FeeMappingModel = mongoose.model<IFeeMapping, IFeeMappingModel>(
  'feemapping',
  preMiddleware(feemappingSchema)
);
