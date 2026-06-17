import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface Payouttrx_RemitPro_SenderType extends Document {
  pspName: string
  integrationType:string
  senderId: string
  type: string
  idType: string
  idNumber: string
  firstName: string
  lastName: string
  gender: string
  dateOfBirth: string
  placeOfBirth: string
  countryId: string
  provinceId: string
  cityId: string
  suburbId: string
  areaId: string
  postCode: string
  address: string
  domicileCountryId: string
  domicileProvinceId: string
  domicileCityId: string
  domicilePostCode: string
  domicileAddress: string
  phone: string
  nationality: string
  email: string
  idPublicationDate: string
  validUntilDate: string
  createdAt: string;
  updatedAt: string;
}

interface Payouttrx_RemitPro_SenderModel extends Model<Payouttrx_RemitPro_SenderType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<Payouttrx_RemitPro_SenderType>>;
}

const PayouttrxRemitProSchema = new mongoose.Schema<
Payouttrx_RemitPro_SenderType,
Payouttrx_RemitPro_SenderModel
>(
  {
    pspName: {
      type: String,
      required: true,
    },
    integrationType: {
      type: String,
      required: true,
    },
    senderId: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      default: 'CASH_TO_ACCOUNT'
    },
    idType: {
      type: String,
      required: true
    },
    idNumber: {
      type: String,
      required: true
    },
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    gender: {
      type: String,
      required: true
    },
    dateOfBirth: {
      type: String,
      required: true
    },
    placeOfBirth: {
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
    postCode: {
      type: String,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    domicileCountryId: {
      type: String,
      required: true
    },
    domicileProvinceId: {
      type: String,
      required: true
    },
    domicileCityId: {
      type: String,
      required: true
    },
    domicilePostCode: {
      type: String,
      required: true
    },
    domicileAddress: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    nationality: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    idPublicationDate: {
      type: String,
      required: true
    },
    validUntilDate: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
PayouttrxRemitProSchema.plugin(toJSON);
PayouttrxRemitProSchema.plugin(paginate);

export const Payouttrx_RemitPro_Sender = mongoose.model<
Payouttrx_RemitPro_SenderType,
Payouttrx_RemitPro_SenderModel
>('payouttrx_remitPro_senders', preMiddleware(PayouttrxRemitProSchema));
