import { Document, model, Schema, Model } from 'mongoose';
import { paginate, toJSON } from './plugins';
import { Pagination } from 'index';
import preMiddleware from '../utils/pre-middleware';

export interface IOffer extends Document {
  purpose: string;
  userId: Schema.Types.ObjectId;
  amount: number;
  interest: number;
  total: number;
  months: number;
  monthly: number;
  status: string;
  nextAt: Date;
  startedAt: Date;
}

interface OfferModel extends Model<IOffer> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IOffer>>;
}

const offerSchema = new Schema<IOffer, OfferModel>(
  {
    purpose: {
      type: String,
      required: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'players'
    },
    amount: {
      type: Number,
      required: true
    },
    interest: {
      type: Number,
      required: true
    },
    total: {
      type: Number,
      required: true
    },
    monthly: {
      type: Number,
      required: true
    },
    months: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      required: true,
      enum: ['Due', 'Active', 'Closed'],
      default: 'Active'
    },
    nextAt: {
      type: Date,
      required: true,
      default: Date.now
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
offerSchema.plugin(toJSON);
offerSchema.plugin(paginate);

export const Offer = model<IOffer, OfferModel>(
  'offers',
  preMiddleware(offerSchema)
);
