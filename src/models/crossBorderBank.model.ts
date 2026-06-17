import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { AccountBalanceReconciliationStatus } from '../config/status';
import { generateRandomString } from '../utils/library';

export interface ICrossBorderBank extends Document {
  remittance_code: string
  remittance_apikey: string
  remittance_secretkey: string
  account_number: string
  bank_name: string
  swift_code: string
  bank_address: string
  holder_name: string
  currency: any
  customerType: string
  groupType: string
  balance: number | null
  AccountBalanceReconciliationStatus:string
  mobilenumber: string
  country_code: string
  userid: Schema.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ICrossBorderBankModel extends Model<ICrossBorderBank> {
  isAccountNumberTaken: (
    account_number: string,
    excludeVAccountId?: string
  ) => Promise<boolean>;

  isNameTaken: (bank_name: string, excludeVAccountId?: string) => Promise<boolean>;

  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<ICrossBorderBank>>;
}

const crossborderbankSchema = new mongoose.Schema<ICrossBorderBank, ICrossBorderBankModel>({
  AccountBalanceReconciliationStatus: {
    type: String,
    enum: AccountBalanceReconciliationStatus,
    default: AccountBalanceReconciliationStatus[0]
  },
  remittance_code: {
    required: true,
    type: String
  },
  remittance_apikey: {
    default: "",
    type: String
  },
  remittance_secretkey: {
    default: "",
    type: String
  },
  account_number: {
    required: true,
    type: String
  },
  holder_name: {
    required: true,
    type: String
  },
  bank_name: {
    required: true,
    type: String
  },
  swift_code: {
    required: true,
    type: String
  },
  bank_address: {
    required: true,
    type: String
  },
  currency: {
    required: false,
    type: Schema.Types.ObjectId,
    ref: 'currencylist'
  },
  balance: {
    required: false,
    type: Number,
    default: 0
  },
  userid: {
    required: true,
    type: Schema.Types.ObjectId,
    ref: 'users',
  },
  groupType: {
    required: true,
    type: String
  },
  customerType: {
    required: true,
    type: String
  },
  country_code: {
    required: true,
    type: String
  },
  mobilenumber: {
    required: true,
    type: String
  }
}, {
  timestamps: true,
});

// add plugin that converts mongoose to json
crossborderbankSchema.plugin(toJSON);
crossborderbankSchema.plugin(paginate);

crossborderbankSchema.statics.isAccountNumberTaken = async function (
  accountNumber: string,
  excludeVAccountId?: string
): Promise<boolean> {
  const vaccount = await this.findOne({
    accountNumber,
    _id: { $ne: excludeVAccountId }
  });
  return !!vaccount;
};

crossborderbankSchema.statics.isNameTaken = async function (
  name: string,
  excludeVAccountId?: string
): Promise<boolean> {
  const vaccount = await this.findOne({
    name,
    _id: { $ne: excludeVAccountId }
  });
  return !!vaccount;
};

crossborderbankSchema.pre<ICrossBorderBank>('save', async function (next): Promise<void> {
  this.remittance_apikey = generateRandomString(45);
  this.remittance_secretkey = generateRandomString(50);
  next();
});

export const CrossBorderBank = mongoose.model<ICrossBorderBank, ICrossBorderBankModel>(
  'cross_border_bank',
  preMiddleware(crossborderbankSchema)
);
