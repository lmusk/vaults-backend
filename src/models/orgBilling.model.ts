import { toJSON, paginate } from './plugins';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';
import { getRandomDigit } from '../utils/library';

export interface IOrgBilling extends Document {
    name: string;
    id: string;
    created_userid: Types.ObjectId;
    bank_charges: boolean;
    currency: Schema.Types.ObjectId

    own_inward_float: number;
    own_inward_fixed: number;
    own_outward_float: number;
    own_outward_fixed: number;

    Customer_inward_float: number;
    Customer_inward_fixed: number;
    Customer_outward_float: number;
    Customer_outward_fixed: number;

    Customer_manual_float: number;
    Customer_manual_fixed: number;
    own_manual_float: number;
    own_manual_fixed: number;

    External_inward_float: number;
    External_inward_fixed: number;
    External_outward_float: number;
    External_outward_fixed: number;

    Payee_inward_float: number;
    Payee_inward_fixed: number;
    Payee_outward_float: number;
    Payee_outward_fixed: number;

    own_stablecoin_inward_float: number;
    own_stablecoin_inward_fixed: number;
    own_stablecoin_swap_float: number;
    own_stablecoin_swap_fixed: number;
    own_stablecoin_outward_float: number;
    own_stablecoin_outward_fixed: number;
    customer_stablecoin_inward_float: number;
    customer_stablecoin_inward_fixed: number;
    customer_stablecoin_swap_float: number;
    customer_stablecoin_swap_fixed: number;
    customer_stablecoin_outward_float: number;
    customer_stablecoin_outward_fixed: number;

    account_opening_cost: number;
    account_modification: string;
    account_mmg: string;
    min_deposit: number;
    min_account_balance: number;
    usdt_deposit: number;
    usdt_withdraw: number;
    no_charges: number
}

interface IOrgBillingModel extends Model<IOrgBilling> {
    paginate: (filter: object, options?: object) => Promise<Pagination<IOrgBilling>>;
}

const orgBillingSchema = new mongoose.Schema<IOrgBilling, IOrgBillingModel>(
    {
        currency: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'currencylist'
        },
        name: {
            required: true,
            type: String
        },
        id: {
            default: '',
            type: String
        },
        created_userid: {
            type: Schema.Types.ObjectId,
            ref: 'users',
            required: true
        },
        bank_charges: {
            type: Boolean,
            default: false
        },
        own_inward_float: {
            default: 0,
            type: Number
        },
        own_inward_fixed: {
            default: 0,
            type: Number
        },
        own_outward_fixed: {
            default: 0,
            type: Number
        },
        own_outward_float: {
            default: 0,
            type: Number
        },
        Customer_outward_fixed: {
            default: 0,
            type: Number
        },
        Customer_outward_float: {
            default: 0,
            type: Number
        },
        Customer_inward_fixed: {
            default: 0,
            type: Number
        },
        Customer_inward_float: {
            default: 0,
            type: Number
        },
        Customer_manual_fixed: {
            default: 0,
            type: Number
        },
        Customer_manual_float: {
            default: 0,
            type: Number
        },
        own_manual_fixed: {
            default: 0,
            type: Number
        },
        own_manual_float: {
            default: 0,
            type: Number
        },
        External_outward_fixed: {
            default: 0,
            type: Number
        },
        External_outward_float: {
            default: 0,
            type: Number
        },
        External_inward_fixed: {
            default: 0,
            type: Number
        },
        External_inward_float: {
            default: 0,
            type: Number
        },
        Payee_outward_fixed: {
            default: 0,
            type: Number
        },
        Payee_outward_float: {
            default: 0,
            type: Number
        },
        Payee_inward_fixed: {
            default: 0,
            type: Number
        },
        Payee_inward_float: {
            default: 0,
            type: Number
        },
        own_stablecoin_inward_float: {
            default: 0,
            type: Number
        },
        own_stablecoin_inward_fixed: {
            default: 0,
            type: Number
        },
        own_stablecoin_swap_float: {
            default: 0,
            type: Number
        },
        own_stablecoin_swap_fixed: {
            default: 0,
            type: Number
        },
        own_stablecoin_outward_float: {
            default: 0,
            type: Number
        },
        own_stablecoin_outward_fixed: {
            default: 0,
            type: Number
        },
        customer_stablecoin_inward_float: {
            default: 0,
            type: Number
        },
        customer_stablecoin_inward_fixed: {
            default: 0,
            type: Number
        },
        customer_stablecoin_swap_float: {
            default: 0,
            type: Number
        },
        customer_stablecoin_swap_fixed: {
            default: 0,
            type: Number
        },
        customer_stablecoin_outward_float: {
            default: 0,
            type: Number
        },
        customer_stablecoin_outward_fixed: {
            default: 0,
            type: Number
        },

        account_opening_cost: {
            default: 0,
            type: Number
        },

        account_modification: {
            default: "",
            type: String
        },

        account_mmg: {
            default: "",
            type: String
        },

        min_deposit: {
            default: 0,
            type: Number
        },

        min_account_balance: {
            default: 0,
            type: Number
        },
        usdt_deposit: {
            default: 0,
            type: Number
        },
        usdt_withdraw: {
            default: 0,
            type: Number
        },
        no_charges: {
            default: 0,
            type: Number
        }

    }, {
    timestamps: true
}
);

// add plugin that converts mongoose to json
orgBillingSchema.plugin(toJSON);

// add plugin that converts mongoose to json
orgBillingSchema.plugin(paginate);
orgBillingSchema.pre<IOrgBilling>('save', async function (next): Promise<void> {
    this.id = getRandomDigit().toString();
    next();
});
export const OrgBillingModel = mongoose.model<IOrgBilling, IOrgBillingModel>('organizationbilling', preMiddleware(orgBillingSchema));
