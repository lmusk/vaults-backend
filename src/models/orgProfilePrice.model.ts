import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IOrgProfilePrice extends Document {
  name: string;
  currency: Types.ObjectId;
  fixedFee_sell: number;
  percentFee_sell: number;
  percentFee_buy: number;
  fixedFee_buy: number;
  description: string;
  pspName: string;
  endeavor_name: Types.ObjectId;
}

interface IOrgProfilePriceModel extends Model<IOrgProfilePrice> {
  isFeeNameTaken: (
    name: string,
    excludeProfilePriceId?: string
  ) => Promise<boolean>;
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IOrgProfilePrice>>;
}

const pricingSchema = new mongoose.Schema<
  IOrgProfilePrice,
  IOrgProfilePriceModel
>({
  name: {
    required: true,
    type: String
  },
  endeavor_name: {
    type: Schema.Types.ObjectId,
    ref: 'client_user_iban_associate',
    required: true
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'currencylist',
    required: true
  },
  fixedFee_sell: {
    type: Number,
    required: true,
    default: 0
  },
  fixedFee_buy: {
    type: Number,
    required: true,
    default: 0
  },
  percentFee_buy: {
    type: Number,
    required: true,
    default: 0
  },
  percentFee_sell: {
    type: Number,
    required: true,
    default: 0
  },
  description: {
    type: String,
    default: ''
  },
  pspName: {
    type: String
  }
});

// add plugin that converts mongoose to json
pricingSchema.plugin(toJSON);
pricingSchema.plugin(paginate);

pricingSchema.statics.isFeeNameTaken = async function (
  name: string,
  excludeProfilePriceId?: string
): Promise<boolean> {
  const profilePrice = await this.findOne({
    name,
    _id: { $ne: excludeProfilePriceId }
  });
  return !!profilePrice;
};

export const OrgProfilePrice = mongoose.model<
  IOrgProfilePrice,
  IOrgProfilePriceModel
>('orgProfilePrice', preMiddleware(pricingSchema));
