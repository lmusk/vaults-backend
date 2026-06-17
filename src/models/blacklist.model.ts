import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface BlaclistType extends Document {
    bankaccount: string[], //IP Address
    pspName: string[], //IP Address
    userId: Types.ObjectId;
}

interface BlaclistModel extends Model<BlaclistType> {
    paginate: (filter: object, options?: object) => Promise<Pagination<BlaclistType>>;
}

const securitySchema = new mongoose.Schema<BlaclistType, BlaclistModel>(
    {
        bankaccount: { 
            type: [],
            required: true
        },
        pspName: { 
            type: [],
            required: true
        },
        userId: { type: Schema.Types.ObjectId, ref: 'users', required: true },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
securitySchema.plugin(toJSON);
securitySchema.plugin(paginate);

export const Blacklist = mongoose.model<BlaclistType, BlaclistModel>('blacklist', preMiddleware(securitySchema));    