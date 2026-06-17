import preMiddleware from '../utils/pre-middleware';
import { toJSON } from './plugins/_index';
import mongoose, { Document } from 'mongoose';

export interface ICmsmanage extends Document {
  type: string;
  value: object;
}

const cmsmanageSchema = new mongoose.Schema<ICmsmanage>(
  {
    type: {
      required: true,
      type: String
    },
    value: {
      required: true,
      type: Object
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
cmsmanageSchema.plugin(toJSON);

export const Cmsmanage = mongoose.model<ICmsmanage>(
  'cmsmanage',
  preMiddleware(cmsmanageSchema)
);
