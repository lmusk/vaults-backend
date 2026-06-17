import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IOrganization extends Document {
  name: string;
  address: string;
  legal_type: string;
  sector: string;
  region: string;
  userid: Types.ObjectId
}

interface IOrganizationModel extends Model<IOrganization> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IOrganization>>;
}

const orgGroupSchema = new mongoose.Schema<IOrganization, IOrganizationModel>(
  {
    name: {
      required: true,
      type: String
    },
    address: {
      required: true,
      type: String
    },
    legal_type: {
      type: String,
    },
    sector: {
      type: String,
      required: true
    },
    region: {
      type: String
    },
    userid: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'users',
    },
  }, {
  timestamps: true
}
);

// add plugin that converts mongoose to json
orgGroupSchema.plugin(toJSON);

// add plugin that converts mongoose to json
orgGroupSchema.plugin(paginate);

export const Organization = mongoose.model<IOrganization, IOrganizationModel>('organization_profile', preMiddleware(orgGroupSchema));
