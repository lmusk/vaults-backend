import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface SecurityType extends Document {
  ipaddress: string[]; //IP Address
  userId: Types.ObjectId;
  deletedip: string[];
  deletedAt: Date;
  pspName: string[];
}

interface SecurityModel extends Model<SecurityType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<SecurityType>>;
}

const securitySchema = new mongoose.Schema<SecurityType, SecurityModel>(
  {
    ipaddress: {
      type: [],
      required: true
    },
    userId: { type: Schema.Types.ObjectId, ref: 'users', required: true },
    deletedip: {
      type: []
    },
    pspName: {
      type: []
    },
    deletedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
securitySchema.plugin(toJSON);
securitySchema.plugin(paginate);

export const Security = mongoose.model<SecurityType, SecurityModel>(
  'whitelist',
  preMiddleware(securitySchema)
);
