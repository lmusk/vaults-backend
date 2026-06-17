import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { string } from 'joi';

export interface IClientUser extends Document {
  user_id: Types.ObjectId;
  cross_border_bank: Types.ObjectId;
  pspName: Types.ObjectId;
  vir_acc_num: Types.ObjectId;
  pro_name: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ClientUserIBANModel extends Model<IClientUser> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IClientUser>>;
}

const UserIBAN_schema = new mongoose.Schema<IClientUser, ClientUserIBANModel>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'users',
      required: true

    },
    pspName: {
      type: Schema.Types.ObjectId,
      ref: 'pay_service',
      required: true
    },
    cross_border_bank: {
      type: Schema.Types.ObjectId,
      ref: 'cross_border_bank',
    },
    vir_acc_num: {
      type: Schema.Types.ObjectId,
      ref: 'vaults-va',
      required: true
    },
    pro_name: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
UserIBAN_schema.plugin(toJSON);
UserIBAN_schema.plugin(paginate);

export const ClientUser = mongoose.model<IClientUser, ClientUserIBANModel>(
  'client_user_iban_associate',
  preMiddleware(UserIBAN_schema)
);
