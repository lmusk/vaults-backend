import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { FlaggedStatus } from '../config/status';

export interface IAccountstatementFlaggedTrx extends Document {
    // status: string
    // currency: Schema.Types.ObjectId
    master_id: Schema.Types.ObjectId
    reason: string
    // from: Schema.Types.ObjectId
    // clientLedger: Schema.Types.ObjectId
    // total_amount: number
}

interface IAccountstatementFlaggedTrxModel extends Model<IAccountstatementFlaggedTrx> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IAccountstatementFlaggedTrx>>;
}

const accountstatementflaggedtrxSchema = new mongoose.Schema<IAccountstatementFlaggedTrx, IAccountstatementFlaggedTrxModel>(
    {
        master_id: {
            type: Schema.Types.ObjectId,
            ref: 'accountstatement_master',
            required: true,
        },
        reason: {
            type: String,
            required: true
        }
        // total_amount: {
        //     required: true,
        //     type: Number
        // },
        // status: {
        //     type: String,
        //     enum: FlaggedStatus,
        //     default: FlaggedStatus[0]
        // },
        // from: {
        //     type: Schema.Types.ObjectId,
        //     ref: 'vaults-va',
        //     required: true
        // },
        // clientLedger: {
        //     required: true,
        //     type: Schema.Types.ObjectId,
        //     ref: 'accountstatement_client',
        // },
        // currency: {
        //     required: false,
        //     type: Schema.Types.ObjectId,
        //     ref: 'currencylist'
        // },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
accountstatementflaggedtrxSchema.plugin(toJSON);
accountstatementflaggedtrxSchema.plugin(paginate);

export const AccountstatementFlaggedTRX = mongoose.model<IAccountstatementFlaggedTrx, IAccountstatementFlaggedTrxModel>('accountstatement_flagged_trx', preMiddleware(accountstatementflaggedtrxSchema));
