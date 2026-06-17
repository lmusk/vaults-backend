import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IBANGroup extends Document {
  name: string;
}

interface IBANGroupModel extends Model<IBANGroup> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IBANGroup>>;
}

const ibangroupSchema = new mongoose.Schema<IBANGroup, IBANGroupModel>({
  name: {
    required: true,
    type: String
  }
});

// add plugin that converts mongoose to json
ibangroupSchema.plugin(toJSON);

// add plugin that converts mongoose to json
ibangroupSchema.plugin(paginate);

export const BANGroupModel = mongoose.model<IBANGroup, IBANGroupModel>(
  'ibangroup',
  preMiddleware(ibangroupSchema)
);
