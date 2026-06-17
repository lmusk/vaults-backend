import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { transfer_type } from '../config/status';
import preMiddleware from '../utils/pre-middleware';

export interface RemittanceType extends Document {
  createdAt: Date;
  merchant: string;
  transfer_type: string;
  amount: string;
  merchant_rNum: string;
  benefy_type: string;
  benefy_no: string;
  benefy_ifsc: string;
  benefy_name: string;
  benefy_bank: string;
  benefy_bank_branch: string;
}

interface RemittanceModel extends Model<RemittanceType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<RemittanceType>>;
}

const remittanceSchema = new mongoose.Schema<RemittanceType, RemittanceModel>(
  {
    merchant: {
      //Search Merchant
      required: true,
      type: String
    },
    transfer_type: {
      //Transfer Type
      type: String,
      enum: transfer_type
    },
    amount: {
      //Amount
      type: String,
      required: true
    },
    merchant_rNum: {
      //Merchant Reference Number
      type: String,
      required: true
    },
    benefy_type: {
      //Beneficiary Type
      type: String,
      required: true
    },
    benefy_no: {
      //Beneficiary A/C No
      type: String,
      required: true
    },
    benefy_ifsc: {
      //Beneficiary IFSC Code
      type: String,
      required: true
    },
    benefy_name: {
      //Beneficiary Name
      type: String
    },
    benefy_bank: {
      //Beneficiary Bank
      type: String
    },
    benefy_bank_branch: {
      //Beneficiary Bank Branch
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
remittanceSchema.plugin(toJSON);

// add plugin that converts mongoose to json
remittanceSchema.plugin(paginate);

export const Remittance = mongoose.model<RemittanceType, RemittanceModel>(
  'remittance',
  preMiddleware(remittanceSchema)
);
