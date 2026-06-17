import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface ICustomer extends Document {
  type: string;
  loginId: string;
  createdBy: Schema.Types.ObjectId;
}

interface ICustomerModel extends Model<ICustomer> {
  isLoginIdTaken: (
    loginId: string,
    excludeCustomerId?: string
  ) => Promise<boolean>;

  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<ICustomer>>;
}

const customerSchema = new mongoose.Schema<ICustomer, ICustomerModel>(
  {
    type: {
      required: true,
      trim: true,
      type: String
    },
    loginId: {
      required: true,
      trim: true,
      type: String
    },
    createdBy: {
      required: true,
      type: Schema.Types.ObjectId,
      ref: 'users'
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
customerSchema.plugin(toJSON);
customerSchema.plugin(paginate);

customerSchema.statics.isLoginIdTaken = async function (
  loginId: string,
  excludeCustomerId?: string
): Promise<boolean> {
  const customer = await this.findOne({
    loginId,
    _id: { $ne: excludeCustomerId }
  });
  return !!customer;
};

export const Customer = mongoose.model<ICustomer, ICustomerModel>(
  'customers',
  preMiddleware(customerSchema)
);
