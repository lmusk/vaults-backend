import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface Payouttrx_easylinktype extends Document {
  pspName: string; // PSP name
  vaultsVA: any; // vaccount Id
  integrationType: string;
  source: Object;
  destination: Object;
  transaction: Object;
  reference: string;
  state: number;
  reason: string;
  rate: string;
  fee: string;
  fee_currency: string;
  request_ip: string;
  createdAt: string;
  updatedAt: string;
}

interface Payouttrx_easylink_model extends Model<Payouttrx_easylinktype> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<Payouttrx_easylinktype>>;
}

const Payouttrx_easylinkSchema = new mongoose.Schema<
  Payouttrx_easylinktype,
  Payouttrx_easylink_model
>(
  {
    pspName: {
      required: true,
      type: String
    },
    vaultsVA: {
      type: Schema.Types.ObjectId,
      ref: 'vaults-va'
    },
    integrationType: {
      required: true,
      type: String
    },
    source: {
      required: true,
      type: Object
    },
    destination: {
      required: true,
      type: Object
    },
    transaction: {
      required: true,
      type: Object
    },
    reference: {
      required: true,
      type: String,
    },
    state: {
      required: true,
      type: Number,
    },
    reason: {
      required: false,
      default: '',
      type: String,
    },
    rate: {
      required: true,
      type: String,
    },
    fee: {
      required: true,
      type: String,
    },
    fee_currency: {
      required: true,
      type: String,
    },
    request_ip: {
      required: true,
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
Payouttrx_easylinkSchema.plugin(toJSON);
Payouttrx_easylinkSchema.plugin(paginate);

export const Payouttrx_easylink = mongoose.model<
  Payouttrx_easylinktype,
  Payouttrx_easylink_model
>('payouttrx_easylink', preMiddleware(Payouttrx_easylinkSchema));
