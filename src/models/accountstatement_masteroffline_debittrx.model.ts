import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { AccountBalanceReconciliationStatus } from '../config/status';

export interface IAccountstatementMasterDebitTrx extends Document {
    status: string
    from: Schema.Types.ObjectId
    exchange_rate: number
    remarks: string
    sent: string
    sent_currency: Schema.Types.ObjectId
    sent_amt: number
}

interface IAccountstatementMasterofflinedebitTrxModel extends Model<IAccountstatementMasterDebitTrx> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IAccountstatementMasterDebitTrx>>;
}

const accountstatementmasterofflinedebittrxSchema = new mongoose.Schema<IAccountstatementMasterDebitTrx, IAccountstatementMasterofflinedebitTrxModel>(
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
        sent_currency: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'currencylist'
        },
        sent: {
            required: true,
            type: String
        },
        sent_amt: {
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
accountstatementmasterofflinedebittrxSchema.plugin(toJSON);
accountstatementmasterofflinedebittrxSchema.plugin(paginate);

export const AccountstatementMasterOfflineDebitTRX = mongoose.model<IAccountstatementMasterDebitTrx, IAccountstatementMasterofflinedebitTrxModel>('accountstatement_masteroffline_debittrx', preMiddleware(accountstatementmasterofflinedebittrxSchema));
