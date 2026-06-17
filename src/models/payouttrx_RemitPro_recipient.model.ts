import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface Payouttrx_RemitPro_RecipientType extends Document {
  pspName: string;
  integrationType:string;
  type: string;
  firstName: string;
  lastName: string;
  countryId: string;
  provinceId: string;
  cityId: string;
  suburbId: string;
  areaId: string;
  recipientId: string;
}

interface Payouttrx_RemiPro_RecipientModel extends Model<Payouttrx_RemitPro_RecipientType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<Payouttrx_RemitPro_RecipientType>>;
}

const PayouttrxRemitProSchema = new mongoose.Schema<
  Payouttrx_RemitPro_RecipientType,
  Payouttrx_RemiPro_RecipientModel
>(
  {
    integrationType: {
      type: String,
      required: true,
    },
    pspName: {
      type: String,
      required: true,
    },
    type: {
      required: true,
      default: 'CASH_TO_ACCOUNT',
      type: String
    },
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    countryId: {
      type: String,
      required: true
    },
    provinceId: {
      type: String,
      required: true
    },
    cityId: {
      type: String,
      required: true
    },
    suburbId: {
      type: String,
      required: true
    },
    areaId: {
      type: String,
      required: true
    },
    recipientId: {
      required: true,
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
PayouttrxRemitProSchema.plugin(toJSON);
PayouttrxRemitProSchema.plugin(paginate);

export const Payouttrx_RemitPro_Recipient = mongoose.model<
  Payouttrx_RemitPro_RecipientType,
  Payouttrx_RemiPro_RecipientModel
>('payouttrx_remitPro_recipients', preMiddleware(PayouttrxRemitProSchema));
