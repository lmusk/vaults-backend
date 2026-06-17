import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import { getIndiatime } from '../utils/time';
import preMiddleware from '../utils/pre-middleware';
// import { AccountBalanceReconciliationStatus } from '../config/status';

export interface IVAccount extends Document {
  accountNumber: string;
  name: string;
  // bank: string;
  // swift: string;
  // bankAddress: string;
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
  // AccountBalanceReconciliationStatus?: string
}

interface IVAccountModel extends Model<IVAccount> {
  isAccountNumberTaken: (
    accountNumber: string,
    excludeVAccountId?: string
  ) => Promise<boolean>;

  isNameTaken: (name: string, excludeVAccountId?: string) => Promise<boolean>;

  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IVAccount>>;
}

const vaccountSchema = new mongoose.Schema<IVAccount, IVAccountModel>({
  // AccountBalanceReconciliationStatus: {
  //   type: String,
  //   enum: AccountBalanceReconciliationStatus,
  //   default: AccountBalanceReconciliationStatus[0]
  // },
  accountNumber: {
    required: true,
    type: String
  },
  name: {
    required: true,
    type: String
  },
  // bank: {
  //   required: true,
  //   type: String
  // },
  // swift: {
  //   required: true,
  //   type: String
  // },
  // bankAddress: {
  //   required: true,
  //   type: String
  // },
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
    required: true,
    type: String
  },
  bankBalance: {
    required: true,
    type: String
  },
  groupType: {
    required: true,
    type: String
  }
});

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

vaccountSchema.pre<IVAccount>('save', async function (next): Promise<void> {
  // this.createdAt = getIndiatime();
  // this.updatedAt = getIndiatime();
  next();
});

export const VAccount = mongoose.model<IVAccount, IVAccountModel>(
  'vaccounts',
  preMiddleware(vaccountSchema)
);
