import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface ILocalFee extends Document {
    item: string;
    price: number;
    currency: string;
}

interface ILocalFeeModel extends Model<ILocalFee> {
    paginate: (filter: object, options?: object) => Promise<Pagination<ILocalFee>>;
}

const localfeeSchema = new mongoose.Schema<ILocalFee, ILocalFeeModel>(
    {
        item: {
            required: true,
            type: String
        },
        price: {
            required: true,
            type: Number
        },
        currency: {
            required: true,
            type: String
        }
    }
);

// add plugin that converts mongoose to json
localfeeSchema.plugin(toJSON);

// add plugin that converts mongoose to json
localfeeSchema.plugin(paginate);

export const LocalfeeModel = mongoose.model<ILocalFee, ILocalFeeModel>('localfee', preMiddleware(localfeeSchema));
