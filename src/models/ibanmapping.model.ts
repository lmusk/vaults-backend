import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IBANMapping extends Document {
  playerId: Types.ObjectId;
  groupId: Types.ObjectId;
}

interface IBANMappingModel extends Model<IBANMapping> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IBANMapping>>;
}

const ibanmappingSchema = new mongoose.Schema<IBANMapping, IBANMappingModel>({
  playerId: {
    type: Schema.Types.ObjectId,
    ref: 'players',
    required: true
  },
  groupId: {
    type: Schema.Types.ObjectId,
    ref: 'ibangroup',
    required: true
  }
});

// add plugin that converts mongoose to json
ibanmappingSchema.plugin(toJSON);

// add plugin that converts mongoose to json
ibanmappingSchema.plugin(paginate);

export const BANMappingModel = mongoose.model<IBANMapping, IBANMappingModel>(
  'ibanmapping',
  preMiddleware(ibanmappingSchema)
);
