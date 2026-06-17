import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IBankProvider extends Document {
    provider_name: string
    provider_nickname: string
    prefix: number
    subfix: number
    bank_name: string
    swift_code: string
    beneficiary_bank: string
    beneficiary_swift_code: string
    bank_address: string
    // org_userid: Types.ObjectId;
    currency: Types.ObjectId;
    correspondent_bank: string
    correspondent_swift: string
    branch: string
}

interface IBankproviderModel extends Model<IBankProvider> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IBankProvider>>;
}

const bankProviderSchema = new mongoose.Schema<IBankProvider, IBankproviderModel>(
    {
        provider_name: {
            required: true,
            type: String
        },
        provider_nickname: {
            required: true,
            type: String
        },
        prefix: {
            required: true,
            type: Number
        },
        subfix: {
            required: true,
            type: Number
        },
        bank_name: {
            required: true,
            type: String
        },
        swift_code: {
            required: true,
            type: String
        },
        beneficiary_bank: {
            required: true,
            type: String
        },
        beneficiary_swift_code: {
            required: true,
            type: String
        },
        bank_address: {
            required: true,
            type: String
        },
        branch: {
            required: true,
            type: String
        },
        correspondent_bank: {
            required: true,
            type: String
        },
        correspondent_swift: {
            required: true,
            type: String
        },
        // org_userid: { type: Schema.Types.ObjectId, ref: 'orgusers', required: true },
        currency: {
            required: false,
            type: Schema.Types.ObjectId,
            ref: 'currencylist'
          },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
bankProviderSchema.plugin(toJSON);
bankProviderSchema.plugin(paginate);

export const BankProvider = mongoose.model<IBankProvider, IBankproviderModel>('bank_provider', preMiddleware(bankProviderSchema));
