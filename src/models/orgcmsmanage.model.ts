import preMiddleware from '../utils/pre-middleware';
import { toJSON } from './plugins/_index';
import mongoose, { Document } from 'mongoose';

export interface IORGCmsmanage extends Document {
  type: string;
  value: object;
}

const orgcmsmanageSchema = new mongoose.Schema<IORGCmsmanage>(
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
orgcmsmanageSchema.plugin(toJSON);

export const ORGCmsmanage = mongoose.model<IORGCmsmanage>(
  'orgcmsmanage',
  preMiddleware(orgcmsmanageSchema)
);
