import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { string } from 'joi/lib';
const AutoIncrement = require('mongoose-sequence')(mongoose);

export interface IAccountstatementMaster extends Document {
    order_id: number;
    transactionId: string;
    date: Date;
    valueDate: Date;
    trxDesp1: string;
    trxDesp2: string;
    credit: number;
    debit: number;
    runningBalance: number;
    va_account_number: string;
    remarks: string;
    remitting_party_name: string;
    customer_uetr: string;
    customer_reference: string;
    transaction_reference: string;
    typeof_transaction: string;
    userid: Schema.Types.ObjectId;
    va_accountid: Schema.Types.ObjectId;
    to_accountid?: Schema.Types.ObjectId;
    typeof_transactionid: Schema.Types.ObjectId;
    processedDate: Date
    processedby: Schema.Types.ObjectId
    processedstatus: string
    isupdated: Boolean
    no: number
    invoice_filename: string
}

interface IAccountMasterstatementModel extends Model<IAccountstatementMaster> {
    isTrxDesp2Taken: (trxDesp2: string, excludeAccountstatementId?: string) => Promise<boolean>;
    paginate: (filter: object, options?: object) => Promise<Pagination<IAccountstatementMaster>>;
}


const accountstatementSchema = new mongoose.Schema<IAccountstatementMaster, IAccountMasterstatementModel>(
    {
        date: {
            required: true,
            type: Date
        },
        valueDate: {
            required: false,
            type: Date
        },
        credit: {
            required: true,
            type: Number
        },
        debit: {
            required: true,
            type: Number
        },
        runningBalance: {
            required: true,
            type: Number
        },
        trxDesp1: {
            required: true,
            trim: true,
            type: String,
            default: "TRANSFER"
        },
        trxDesp2: {
            required: true,
            trim: true,
            type: String
        },
        transactionId: {
            required: true,
            type: String
        },
        typeof_transaction: {
            required: false,
            type: String
        },
        transaction_reference: {
            required: false,
            type: String,
            default: ""
        },
        customer_reference: {
            required: false,
            type: String,
            default: ""
        },
        customer_uetr: {
            required: false,
            type: String,
            default: ""
        },
        remitting_party_name: {
            required: false,
            type: String,
            default: ""
        },
        remarks: {
            required: false,
            type: String,
            default: ""
        },
        va_account_number: {
            required: false,
            type: String,
            default: ""
        },
        userid: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'users',
        },
        va_accountid: {
            // required: true,
            type: Schema.Types.ObjectId,
            ref: 'vaults-va',
        },
        to_accountid: {
            // required: true,
            type: Schema.Types.ObjectId,
            ref: 'vaults-va',
        },
        typeof_transactionid: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'typeoftrx',
        },
        processedstatus: {
            type: String,
            default: 'processing'
        },
        processedby: {
            required: false,
            type: Schema.Types.ObjectId,
            ref: 'users',
        },
        processedDate: {
            type: Date,
            default: null
        },
        isupdated: {
            type: Boolean,
            default: false
        },
        no: {
            type: Number,
            default: 0
        },
        invoice_filename: {
            type: String,
            required: false
        },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
accountstatementSchema.plugin(toJSON);
accountstatementSchema.plugin(paginate);
accountstatementSchema.plugin(AutoIncrement, { inc_field: 'no' });


accountstatementSchema.statics.isTrxDesp2Taken = async function (
    trxDesp2: string,
    excludeAccountstatementId?: string
): Promise<boolean> {
    const statement = await this.findOne({ trxDesp2, _id: { $ne: excludeAccountstatementId } });
    return !!statement;
};

export const AccountstatementMaster = mongoose.model<IAccountstatementMaster, IAccountMasterstatementModel>('accountstatement_master', preMiddleware(accountstatementSchema));
