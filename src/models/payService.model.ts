import mongoose, { Document, Model } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface payServiceType extends Document {
  status: boolean; //PSP active/deactive Type
  sendercurrencyType: string; //PSP Currency Type
  receivercurrencyType: string; //PSP Currency Type
  senderCountryCode: string;
  receiverCountryCode: string;
  transferType: string; //PSP Transfer Type
  name: string; //PSP Name”
  integrationType: string; //PSP Integration Type
  accountID: string; //PSP Account ID
  APIKey: string; //PSP API Key
  SecretKey: string; //PSP Secret Key
  MerchantID: string; //PSP Merchant ID
  DigitUsername: string; //PSP Digit username
  DigitPassword: string; //PSP digit password
  DigitGrantType: string; //PSP digit grant type
  Webhook: string; //PSP Webhook
  Tokens: string; //PSP Tokens
  IPWhitelisting: string; //PSP IP Whitelisting
  APIRequestURL: string; //PSP API Request URL
  APIStatusURL: string; //PSP API Status URL
  APIGetBalanceURL: string; //PSP API GetBalance URL
  APIRefundURL: string; //PSP API Refund URL
  ReturnURL: string; //PSP Return URL
  createdAt: string;
}

interface payServiceModel extends Model<payServiceType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<payServiceType>>;
}

const payServiceSchema = new mongoose.Schema<payServiceType, payServiceModel>(
  {
    status: {
      //PSP active/deactive Type
      required: true,
      default: true,
      type: Boolean
    },
    sendercurrencyType: {
      //PSP Currency Type
      required: true,
      type: String
    },
    receivercurrencyType: {
      //PSP Currency Type
      required: true,
      type: String
    },

    senderCountryCode: {
      //PSP Currency Type
      required: true,
      type: String
    },
    receiverCountryCode: {
      //PSP Currency Type
      required: true,
      type: String
    },
    transferType: {
      //PSP Transfer Type
      required: true,
      type: String
    },
    name: {
      //PSP Name”
      required: true,
      type: String
    },
    integrationType: {
      //PSP Integration Type
      required: true,
      type: String
    },
    accountID: {
      //PSP Account ID
      type: String
    },
    APIKey: {
      //PSP API Key
      type: String
    },
    SecretKey: {
      //PSP Secret Key
      type: String
    },
    MerchantID: {
      //PSP Merchant ID
      type: String
    },
    DigitUsername: {
      //PSP API Key
      type: String
    },
    DigitPassword: {
      //PSP Secret Key
      type: String
    },
    DigitGrantType: {
      //PSP Merchant ID
      type: String
    },
    Webhook: {
      //PSP Webhook
      type: String
    },
    Tokens: {
      //PSP Tokens
      type: String
    },
    IPWhitelisting: {
      //PSP IP Whitelisting
      type: String
    },
    APIRequestURL: {
      //PSP API Request URL
      type: String
    },
    APIStatusURL: {
      //PSP API Status URL
      type: String
    },
    APIGetBalanceURL: {
      //PSP API GetBalance URL
      type: String
    },
    APIRefundURL: {
      //PSP API Refund URL
      type: String
    },
    ReturnURL: {
      //PSP Return URL
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
payServiceSchema.plugin(toJSON);
payServiceSchema.plugin(paginate);

export const PayService = mongoose.model<payServiceType, payServiceModel>(
  'pay_service',
  preMiddleware(payServiceSchema)
);
