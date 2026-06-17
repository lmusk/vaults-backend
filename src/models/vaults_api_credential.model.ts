import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import validator from 'validator'
import preMiddleware from '../utils/pre-middleware';

export interface IVaultsCredential extends Document {
    email: string;
    app_id: string;
    app_secret: string;
    type: string;
}

interface IVaultsCredentialModel extends Model<IVaultsCredential> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IVaultsCredential>>;
}

const vaultsCredentialSchema = new mongoose.Schema<IVaultsCredential, IVaultsCredentialModel>(
    {
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            validate(value: string): void {
                if (!validator.isEmail(value)) {
                    throw new Error('Invalid email');
                }
            }
        },
        app_id: {
            required: true,
            type: String
        },
        app_secret: {
            required: true,
            type: String
        },
        type: {
            required: true,
            type: String
        },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
vaultsCredentialSchema.plugin(toJSON);

// add plugin that converts mongoose to json
vaultsCredentialSchema.plugin(paginate);

export const Vaults_Credentials = mongoose.model<IVaultsCredential, IVaultsCredentialModel>(
    'vaults_credentials',
    preMiddleware(vaultsCredentialSchema)
);
