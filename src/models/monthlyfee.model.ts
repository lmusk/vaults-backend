import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IMonthlyFee extends Document {
    item: string;
    amount: number;
    validfrom: string;
}

interface IMonthlyFeeModel extends Model<IMonthlyFee> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IMonthlyFee>>;
}

const monthlyfeeSchema = new mongoose.Schema<IMonthlyFee, IMonthlyFeeModel>(
    {
        item: {
            required: true,
            type: String
        },
        amount: {
            required: true,
            type: Number
        },
        validfrom: {
            required: true,
            type: String
        }
    }
);

// add plugin that converts mongoose to json
monthlyfeeSchema.plugin(toJSON);

// add plugin that converts mongoose to json
monthlyfeeSchema.plugin(paginate);

export const MonthlyfeeModel = mongoose.model<IMonthlyFee, IMonthlyFeeModel>('monthlyfee', preMiddleware(monthlyfeeSchema));
