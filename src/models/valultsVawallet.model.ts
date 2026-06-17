import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IVaultsVAWallet extends Document {
  valultsva_id: Schema.Types.ObjectId;
  balance: number;
  updated_balance: number;
  last_balance: number;
}

interface IVaultsWalletModel extends Model<IVaultsVAWallet> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IVaultsVAWallet>>;
}

const valutsVAwalletSchema = new mongoose.Schema<IVaultsVAWallet, IVaultsWalletModel>(
  {
    valultsva_id: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'vaults-va'
    },
    balance: {
      required: true,
      type: Number,
      default: 0
    },
    updated_balance: {
      required: true,
      type: Number,
      default: 0
    },
    last_balance: {
      required: true,
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
valutsVAwalletSchema.plugin(toJSON);

// add plugin that converts mongoose to json
valutsVAwalletSchema.plugin(paginate);

export const VaultsVaWallet = mongoose.model<IVaultsVAWallet, IVaultsWalletModel>(
  'vaults-va-wallet',
  preMiddleware(valutsVAwalletSchema)
);
