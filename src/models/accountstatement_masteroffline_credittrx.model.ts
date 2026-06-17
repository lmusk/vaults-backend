import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { AccountBalanceReconciliationStatus } from '../config/status';

export interface IAccountstatementMasterCreditTrx extends Document {
    status: string
    from: Schema.Types.ObjectId
    exchange_rate: number
    remarks: string
    receive: string
    receive_currency: Schema.Types.ObjectId
    receive_amt: number
}

interface IAccountstatementMasterofflineCreditTrxModel extends Model<IAccountstatementMasterCreditTrx> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IAccountstatementMasterCreditTrx>>;
}

const accountstatementmasterofflinecredittrxSchema = new mongoose.Schema<IAccountstatementMasterCreditTrx, IAccountstatementMasterofflineCreditTrxModel>(
    {
        status: {
            type: String,
            enum: AccountBalanceReconciliationStatus,
            default: AccountBalanceReconciliationStatus[0]
        },
        from: {
            type: Schema.Types.ObjectId,
            ref: 'vaults-va',
            required: true
        },
        receive_currency: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'currencylist'
        },
        receive: {
            required: true,
            type: String
        },
        receive_amt: {
            required: true,
            type: Number
        },
        exchange_rate: {
            required: true,
            type: Number
        },
        remarks: {
            default: "",
            type: String
        },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
accountstatementmasterofflinecredittrxSchema.plugin(toJSON);
accountstatementmasterofflinecredittrxSchema.plugin(paginate);

export const AccountstatementMasterOfflineCreditTRX = mongoose.model<IAccountstatementMasterCreditTrx, IAccountstatementMasterofflineCreditTrxModel>('accountstatement_masteroffline_credittrx', preMiddleware(accountstatementmasterofflinecredittrxSchema));
