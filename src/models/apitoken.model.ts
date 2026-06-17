import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IApiToken extends Document {
  name: string;
  apikey: string;
  userid: Schema.Types.ObjectId;
  projectid: Schema.Types.ObjectId;
  role?: object;
}

interface IApiTokenModel extends Model<IApiToken> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IApiToken>>;
}

const apitokenSchema = new mongoose.Schema<IApiToken, IApiTokenModel>(
  {
    name: {
      required: true,
      type: String
    },
    userid: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'players'
    },
    projectid: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'projects'
    },
    role: {
      type: Object,
      required: true
    },
    apikey: {
      type: String,
      require: true
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
apitokenSchema.plugin(toJSON);

// add plugin that converts mongoose to json
apitokenSchema.plugin(paginate);

export const ApiToken = mongoose.model<IApiToken, IApiTokenModel>(
  'apitoken',
  preMiddleware(apitokenSchema)
);
