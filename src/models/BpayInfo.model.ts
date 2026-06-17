import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IBpayInfo extends Document {
  createdby: string;
  Bemail: string;
  lname: string;
  lemail: string;
  registerNum: string;
  vatNum: string;
  city: string;
  pcode: string;
  address1: string;
  address2: string;
  site: string;
  createdAt: Date;
  invoiceNum: string;
  invoiceDate: string;
  PrePayBalance: string;
  totalInvoiceAmount: string;
  amountCurType: string;
  curPayDueDate: string;
  nextPayDueDate: string;
  payDate: string;
  payMethod: string;
  payStatus: string;
}

interface BpayInfoModel extends Model<IBpayInfo> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IBpayInfo>>;
}

const BpaySchema = new mongoose.Schema<IBpayInfo, BpayInfoModel>(
  {
    Bemail: {
      //to join with user collection
      type: String,
      default: ''
    },
    createdby: {
      type: String,
      requried: 'createdBy field is required.'
    },
    lname: {
      // Client Legal Name
      type: String,
      default: ''
    },
    lemail: {
      // Client Legal email
      type: String,
      default: ''
    },
    registerNum: {
      // Client Registration number
      type: String,
      default: ''
    },
    vatNum: {
      // Client VAT number
      type: String,
      default: ''
    },
    city: {
      // Client City
      type: String,
      default: ''
    },
    pcode: {
      // Client Postal Code
      type: String,
      default: ''
    },
    address1: {
      // Client Address 1
      type: String,
      default: ''
    },
    address2: {
      // Client Address 2
      type: String,
      default: ''
    },
    site: {
      // Client website
      type: String,
      default: ''
    },
    createdAt: {
      type: Date
    },
    invoiceNum: {
      // Invoice Number
      type: String,
      default: ''
    },
    invoiceDate: {
      // Invoice Date
      type: String,
      default: ''
    },
    PrePayBalance: {
      // Previous Payment Balance
      type: String,
      default: ''
    },
    totalInvoiceAmount: {
      // Total Invoiced Amount
      type: String,
      default: ''
    },
    amountCurType: {
      // Amount Currency Type
      type: String,
      default: ''
    },
    curPayDueDate: {
      // Current Payment Due Date
      type: String,
      default: ''
    },
    nextPayDueDate: {
      // Next Payment Due Date
      type: String,
      default: ''
    },
    payDate: {
      // Payment Date
      type: String,
      default: ''
    },
    payMethod: {
      // Payment Method
      type: String,
      default: ''
    },
    payStatus: {
      // Payment Status
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
BpaySchema.plugin(toJSON);
BpaySchema.plugin(paginate);

export const BpayInfo = mongoose.model<IBpayInfo, BpayInfoModel>(
  'bpayinfo',
  preMiddleware(BpaySchema)
);
