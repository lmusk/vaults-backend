import { Document, model, Schema } from 'mongoose';
import { tokenTypes } from '../config/tokens';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface Payees extends Document {
  user: Schema.Types.ObjectId;
  // For Company Details of SENDER
  sender_company_name: string;
  sender_registration_num: string;
  sender_phone_num: string;
  sender_country_of_incorporation: string;
  sender_address1: string;
  sender_address2: string;
  sender_com_state: string;
  sender_com_city: string;
  sender_post_code: string;
  relationship_with_receiver: string;
  sender_kyt_document: string;
  // For Company Details of RECEIVER
  receiver_type: string;
  receiver_company_name: string;
  receiver_registration_num: string;
  receiver_phone_num: string;
  receiver_country_of_incorporation: string;
  receiver_address1: string;
  receiver_address2: string;
  receiver_com_state: string;
  receiver_com_city: string;
  receiver_post_code: string;
  receiver_kyt_document: string;
  // For Bank Details
  bank_name: string;
  bank_account_num: string;
  receiver_bank_name: string;
  bank_country: string;
  currency: any;
  bic_swift: string;
  intermediary_bank_swift_code: string;
  bank_ABA: string;
  intermediary_bank_name: string;
  status: string;
  isDelete: boolean
  beneficiary_kyt_document: string;
  sender_filename: string;
  receiver_filename: string;
  bank_filename: string;
}

const payeesSchema = new Schema<Payees>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'orgusers',
      required: true
    },
    // For Company Details of SENDER
    sender_company_name: {
      type: String,
      required: true
    },
    sender_registration_num: {
      type: String,
      required: true
    },
    sender_phone_num: {
      type: String,
      required: true
    },
    sender_country_of_incorporation: {
      type: String,
      required: true
    },
    sender_address1: {
      type: String,
      required: true
    },
    sender_address2: {
      type: String,
      required: true
    },
    sender_com_state: {
      type: String,
      required: true
    },
    sender_com_city: {
      type: String,
      required: false
    },
    sender_post_code: {
      type: String,
      required: true
    },
    relationship_with_receiver: {
      type: String,
      required: true
    },
    sender_kyt_document: {
      type: String,
      required: false
    },
    // For Company Details of RECEIVER
    receiver_type: {
      type: String,
      required: true
    },
    receiver_company_name: {
      type: String,
      required: true
    },
    receiver_registration_num: {
      type: String,
      required: false
    },
    receiver_phone_num: {
      type: String,
      required: true
    },
    receiver_country_of_incorporation: {
      type: String,
      required: false
    },
    receiver_address1: {
      type: String,
      required: true
    },
    receiver_address2: {
      type: String,
      required: true
    },
    receiver_com_state: {
      type: String,
      required: false
    },
    receiver_com_city: {
      type: String,
      required: false
    },
    receiver_post_code: {
      type: String,
      required: true
    },
    receiver_kyt_document: {
      type: String,
      required: false
    },

    // For Bank Details
    bank_name: {
      type: String,
      required: true
    },
    bank_account_num: {
      type: String,
      required: true
    },
    receiver_bank_name: {
      type: String,
      required: true
    },
    bank_country: {
      type: String,
      required: true
    },
    currency: {
      type: Schema.Types.ObjectId,
      ref: 'currencylist',
      required: true
    },
    bic_swift: {
      type: String,
      required: true
    },
    intermediary_bank_swift_code: {
      type: String,
      required: false
    },
    bank_ABA: {
      type: String,
      required: false
    },
    intermediary_bank_name: {
      type: String,
      required: false
    },
    status: {
      type: String,
      default: "pending"
    },
    isDelete: {
      type: Boolean,
      default: false
    },
    beneficiary_kyt_document:{
      type: String,
      required: false
    },
    sender_filename: {
      type: String,
      required: false
    },
    receiver_filename: {
      type: String,
      required: false
    },
    bank_filename: {
      type: String,
      required: false    
    },
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
payeesSchema.plugin(toJSON);

export const Payee = model<Payees>('payees', preMiddleware(payeesSchema));
