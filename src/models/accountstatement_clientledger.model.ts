import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { getRandomDigit, getUniqueDigit } from '../utils/library';
import { generateOnlyLetterRandomString } from '../utils/library';
import { required } from 'joi/lib';
const AutoIncrement = require('mongoose-sequence')(mongoose);

export interface IClientLedgerTrx extends Document {
    master_id: Schema.Types.ObjectId
    billing_id: Schema.Types.ObjectId
    org_userid: Schema.Types.ObjectId
    subtrx_id: string
    runningBalance: Number;
    accountBalance: Number;
    openingBalance: Number;
    credit: Number;
    debit: Number;
    type: string;
    value: string;
    postfix: string;
    feetype: string;
    va_accountid: Schema.Types.ObjectId;
    typeof_transactionid: Schema.Types.ObjectId;
    sn: Number;
    status: string;
    fixed_fee?: number;
    percentage_fee?: number;
    total_fee?: number;
    commission?:string
}

interface IClientLedgerTrxModel extends Model<IClientLedgerTrx> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IClientLedgerTrx>>;
    isTrxDesp2Taken: (trxDesp2: string, excludeAccountstatementId?: string) => Promise<boolean>;

}

const ClientledgertrxSchema = new mongoose.Schema<IClientLedgerTrx, IClientLedgerTrxModel>(
    {
        va_accountid: {
            // required: true,
            type: Schema.Types.ObjectId,
            ref: 'vaults-va',
        },
        billing_id: {
            // required: true,
            type: Schema.Types.ObjectId,
            ref: 'organizationbilling',
        },
        master_id: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'accountstatement_master',
        },
        org_userid: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'orgusers',
        },
        subtrx_id: {
            type: String,
        },
        feetype: {
            type: String,
            // required: true,
        },
        postfix: {
            type: String,
            default: "",
        },
        value: {
            type: String,
            // required: true,
        },
        runningBalance: {
            required: false,
            type: Number
        },
        accountBalance: {
            required: false,
            type: Number
        },
        openingBalance: {
            required: false,
            type: Number
        },
        credit: {
            required: false,
            type: Number
        },
        debit: {
            required: false,
            type: Number
        },
        type: {
            required: false,
            type: String
        },
        typeof_transactionid: {
            // required: true,
            type: Schema.Types.ObjectId,
            ref: 'typeoftrx',
        },
        sn: {
            required: false,
            type: Number
        },
        status: {
            required: false,
            type: String
        },
        fixed_fee: {
            required: false,
            type: Number
        },
        percentage_fee: {
            required: false,
            type: Number
        },
        total_fee: {
            required: false,
            type: Number
        },
        commission: {
            required: false,
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
ClientledgertrxSchema.plugin(toJSON);
ClientledgertrxSchema.plugin(paginate);
ClientledgertrxSchema.plugin(AutoIncrement, { inc_field: 'sn' });

ClientledgertrxSchema.pre<IClientLedgerTrx>('save', async function (next): Promise<void> {
    this.subtrx_id = getRandomDigit() + generateOnlyLetterRandomString(5);
    next();
});

ClientledgertrxSchema.statics.isTrxDesp2Taken = async function (
    trxDesp2: string,
    excludeAccountstatementId?: string
): Promise<boolean> {
    const statement = await this.findOne({ trxDesp2, _id: { $ne: excludeAccountstatementId } });
    return !!statement;
};
export const ClientLedgerTRX = mongoose.model<IClientLedgerTrx, IClientLedgerTrxModel>('accountstatement_clientledger', preMiddleware(ClientledgertrxSchema));
