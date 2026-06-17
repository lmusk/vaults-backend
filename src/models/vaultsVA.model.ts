import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { AccountBalanceReconciliationStatus, VATYPE } from '../config/status';

export interface IVaultsVA extends Document {
  accountNumber: string;
  firstname: string;
  lastname: string;
  middlename: string;
  gender: string;
  dateofbirth: string;
  isBusiness: boolean;
  status: boolean;
  name: string;
  groupType: string;
  customerType: string;
  currency: Types.ObjectId;
  balance: number;
  userId: Types.ObjectId;
  priority: boolean;
  mapped: boolean;
  bankBalance: string;
  createdAt: Date;
  updatedAt: Date;
  AccountBalanceReconciliationStatus?: string
  VATYPE: string
  bankpd_id: Types.ObjectId;
  org_userid: Types.ObjectId;
  org_customerid: Types.ObjectId;
  orgusers: object
}
// remittance_code: { $first: '$remittance_code' },
// mobilenumber: { $first: '$mobilenumber' },
// country_code: { $first: '$country_code' },
// remittance_secretkey: { $first: '$remittance_secretkey' },
// remittance_apikey: { $first: '$remittance_apikey' },

interface IVAModel extends Model<IVaultsVA> {
  isAccountNumberTaken: (
    accountNumber: string,
    excludeVAccountId?: string
  ) => Promise<boolean>;

  isNameTaken: (name: string, excludeVAccountId?: string) => Promise<boolean>;

  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IVaultsVA>>;
}

const vaccountSchema = new mongoose.Schema<IVaultsVA, IVAModel>({
  firstname: {
    required: false,
    type: String
  },
  orgusers: {
    type: Object,
    default: {}
  },
  lastname: {
    required: false,
    type: String
  },
  middlename: {
    required: false,
    type: String
  },
  gender: {
    required: false,
    type: String
  },
  dateofbirth: {
    required: false,
    type: String
  },
  isBusiness: {
    required: false,
    type: Boolean,
    default: true
  },
  status: {
    type: Boolean,
    default: false
  },
  AccountBalanceReconciliationStatus: {
    type: String,
    enum: AccountBalanceReconciliationStatus,
    default: AccountBalanceReconciliationStatus[0]
  },
  VATYPE: {
    type: String,
    enum: VATYPE,
    default: VATYPE[0]
  },
  bankpd_id: {
    required: false,
    type: Schema.Types.ObjectId,
    ref: 'bank_provider'
  },
  org_userid: {
    type: Schema.Types.ObjectId,
    ref: 'orgusers',
    required: true
  },
  org_customerid: {
    type: Schema.Types.ObjectId,
    ref: 'orgusers',
    required: false
  },
  accountNumber: {
    required: true,
    type: String
  },
  name: {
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
  priority: {
    required: false,
    type: Boolean,
    default: false
  },
  mapped: {
    required: false,
    type: Boolean,
    default: false
  },
  userId: { type: Schema.Types.ObjectId, ref: 'users', required: true },

  createdAt: {
    type: Date,
    required: false
  },
  updatedAt: {
    type: Date,
    required: false
  },
  customerType: {
    required: false,
    type: String
  },
  bankBalance: {
    // required: true,
    type: String
  },
  groupType: {
    required: true,
    type: String
  },

}, { timestamps: true });

// add plugin that converts mongoose to json
vaccountSchema.plugin(toJSON);
vaccountSchema.plugin(paginate);

vaccountSchema.statics.isAccountNumberTaken = async function (
  accountNumber: string,
  excludeVAccountId?: string
): Promise<boolean> {
  const vaccount = await this.findOne({
    accountNumber,
    _id: { $ne: excludeVAccountId }
  });
  return !!vaccount;
};

vaccountSchema.statics.isNameTaken = async function (
  name: string,
  excludeVAccountId?: string
): Promise<boolean> {
  const vaccount = await this.findOne({
    name,
    _id: { $ne: excludeVAccountId }
  });
  return !!vaccount;
};

export const VaultsVA = mongoose.model<IVaultsVA, IVAModel>(
  'vaults-va',
  preMiddleware(vaccountSchema)
);
