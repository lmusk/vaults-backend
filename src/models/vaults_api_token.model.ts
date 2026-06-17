import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import validator from 'validator'
import preMiddleware from '../utils/pre-middleware';

export interface IVaultsAccessToken extends Document {
    app_id: string
    token: string;
    createdAt: Date;
    expiresAt: Date;
}

interface IVaultsAccessModel extends Model<IVaultsAccessToken> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IVaultsAccessToken>>;
}

const accessTokenSchema = new mongoose.Schema<IVaultsAccessToken, IVaultsAccessModel>(
    {
        app_id: { required: true, type: String},
        token: { required: true, type: String },
        expiresAt: { required: true, type: Date },
        createdAt: { type: Date, default: Date.now }
    },
);

accessTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
accessTokenSchema.index({ access_data: 1 });

// add plugin that converts mongoose to json
accessTokenSchema.plugin(toJSON);

// add plugin that converts mongoose to json
accessTokenSchema.plugin(paginate);

export const Vaults_AccessToken = mongoose.model<IVaultsAccessToken, IVaultsAccessModel>(
    'vaults_accessTokens',
    preMiddleware(accessTokenSchema)
);
