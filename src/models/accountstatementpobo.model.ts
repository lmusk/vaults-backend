import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { POBOSTATUS } from '../config/status';

export interface IAccountstPOBO extends Document {
  request_user: Schema.Types.ObjectId
  approval_user: Schema.Types.ObjectId
  from: Schema.Types.ObjectId
  to: Schema.Types.ObjectId
  status: string
  amount: number
  currency: Schema.Types.ObjectId
  purpose_transfer: string
  uetr_reference_id: string
  createdAt?: Date;
  updatedAt?: Date;
  document: object
}

interface IaccountstatementPOBO extends Model<IAccountstPOBO> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IAccountstPOBO>>;
}

const accountstatementSchema = new mongoose.Schema<IAccountstPOBO, IaccountstatementPOBO>({
  request_user: {
    required: true,
    type: Schema.Types.ObjectId,
    ref: 'users',
  },
  approval_user: {
    type: Schema.Types.ObjectId,
    ref: 'users',
  },
  to: {
    type: Schema.Types.ObjectId,
    ref: 'cross_border_bank',
    required: true
  },
  from: {
    type: Schema.Types.ObjectId,
    ref: 'vaults-va',
    required: true
  },
  status: {
    type: String,
    enum: POBOSTATUS,
    default: POBOSTATUS[0]
  },
  purpose_transfer: {
    type: String,
    required:true,  
  },
  amount: {
    type: Number,
    required:true,  
  },
  uetr_reference_id: {
    type: String,
    required:true,
  },
  document: {
    type: Object,
    default: {}
  },
  currency: {
    required: false,
    type: Schema.Types.ObjectId,
    ref: 'currencylist'
  },
}, {
  timestamps: true,
});

// add plugin that converts mongoose to json
accountstatementSchema.plugin(toJSON);
accountstatementSchema.plugin(paginate);

export const AccountStatementPOBO = mongoose.model<IAccountstPOBO, IaccountstatementPOBO>(
  'accountstatement_pobo',
  preMiddleware(accountstatementSchema)
);
