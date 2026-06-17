import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IAccountstatement extends Document {
    date: Date;
    valueDate: Date;
    trxDesp1: string;
    trxDesp2: string;
    credit: Number;
    debit: Number;
    runningBalance: string;
    bankDetail: string;
    // openingBalance: number;
    // ledgerBalance: number;
    // availableBalance: number;
    clientVANumber: string;
    uetrReference: string;
    statementType: string;
    userid: Schema.Types.ObjectId;
    // bank_id: Schema.Types.ObjectId;
    // org_userid: Schema.Types.ObjectId;
}

interface IAccountstatementModel extends Model<IAccountstatement> {
    isTrxDesp2Taken: (trxDesp2: string, excludeAccountstatementId?: string) => Promise<boolean>;

    paginate: (filter: object, options?: object) => Promise<Pagination<IAccountstatement>>;
}


const accountstatementSchema = new mongoose.Schema<IAccountstatement, IAccountstatementModel>(
    {
        date: {
            required: true,
            type: Date
        },
        valueDate: {
            required: true,
            type: Date
        },
        credit: {
            required: true,
            type: Number
        },
        clientVANumber: {
            default: '',
            type: String
        },
        uetrReference: {
            default: '',
            type: String
        },
        statementType: {
            default: '',
            type: String
        },
        debit: {
            required: true,
            type: Number
        },
        runningBalance: {
            required: true,
            type: String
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
        bankDetail: {
            required: true,
            trim: true,
            type: String
        },
        // openingBalance: {
        //     required: true,
        //     type: Number,
        //     default: 0
        // },
        // ledgerBalance: {
        //     required: true,
        //     type: Number,
        //     default: 0
        // },
        // availableBalance: {
        //     required: true,
        //     type: Number,
        //     default: 0
        // },
        userid: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'users',
        },
        // org_userid: {
        //     required: true,
        //     type: Schema.Types.ObjectId,
        //     ref: 'orgusers',
        // },
        // bank_id: {
        //     required: true,
        //     type: Schema.Types.ObjectId,
        //     ref: 'vaults-va',
        // },

    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
accountstatementSchema.plugin(toJSON);
accountstatementSchema.plugin(paginate);


accountstatementSchema.statics.isTrxDesp2Taken = async function (
    trxDesp2: string,
    excludeAccountstatementId?: string
  ): Promise<boolean> {
    const statement = await this.findOne({ trxDesp2, _id: { $ne: excludeAccountstatementId } });
    return !!statement;
  };

export const Accountstatement = mongoose.model<IAccountstatement, IAccountstatementModel>('accountstatement', preMiddleware(accountstatementSchema));
