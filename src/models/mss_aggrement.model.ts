import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface MA_docType extends Document {
  createdby: string;
  docname: string;
  doc_filename: string;
  doc_id: string;
  mss_email: string; //to join with user collection
  createdAt: string;
  status: boolean
}

interface docModel extends Model<MA_docType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<MA_docType>>;
}

const docSchema = new mongoose.Schema<MA_docType, docModel>(
  {
    createdby: {
      type: String,
      requried: 'createdBy field is required.'
    },
    docname: {
      type: String,
      default: ''
    },
    doc_filename: {
      type: String,
      default: ''
    },
    doc_id: {
      type: String,
      default: ''
    },
    mss_email: {
      type: String,
      default: ''
    },
    status:{
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
docSchema.plugin(toJSON);
docSchema.plugin(paginate);

export const MA_doc = mongoose.model<MA_docType, docModel>(
  'mss_aggrement',
  preMiddleware(docSchema)
);
