import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { number, required } from 'joi/lib';

export interface IVaultsVAWalletHistory extends Document {
  master_id: Schema.Types.ObjectId
  billing_id: Schema.Types.ObjectId
  org_userid: Schema.Types.ObjectId
  subtrx_id: string
  runningBalance: Number;
  credit: Number;
  debit: Number;
  type: string;
  va_accountid: Schema.Types.ObjectId;
  value: string;
  feetype: string;
  typeof_transactionid: Schema.Types.ObjectId;
  postfix: string;
  accountBalance?: number;
}

interface IVaultsWalletHistoryModel extends Model<IVaultsVAWalletHistory> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IVaultsVAWalletHistory>>;
}

const valutsVAwalletHistorySchema = new mongoose.Schema<IVaultsVAWalletHistory, IVaultsWalletHistoryModel>(
  {
    va_accountid: {
      // required: true,
      type: Schema.Types.ObjectId,
      ref: 'vaults-va',
    },
    billing_id: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'organizationbilling',
    },
    master_id: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'accountstatement_master',
    },
    org_userid: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'orgusers',
    },
    subtrx_id: {
      type: String,
    },
    feetype: {
      type: String,
      required: true,
    },
    value: {
      type: String,
      required: false,
    },
    postfix: {
      type: String,
      default: "",
    },
    runningBalance: {
      required: false,
      type: Number
    },
    credit: {
      required: false,
      type: Number
    },
    debit: {
      required: false,
      type: Number
    },
    type: {
      required: false,
      type: String
    },
    typeof_transactionid: {
      // required: true,
      type: Schema.Types.ObjectId,
      ref: 'typeoftrx',
    },
    accountBalance: {
      type: Number,
      required: false
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
valutsVAwalletHistorySchema.plugin(toJSON);

// add plugin that converts mongoose to json
valutsVAwalletHistorySchema.plugin(paginate);

export const VaultsVaWalletHistory = mongoose.model<IVaultsVAWalletHistory, IVaultsWalletHistoryModel>(
  'vaults-va-wallet-history',
  preMiddleware(valutsVAwalletHistorySchema)
);
