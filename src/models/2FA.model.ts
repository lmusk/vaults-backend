import mongoose, { Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

const EFASchema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
        },
        secret_key: {
            type: String,
        },
        otpUrl: {
            type: String,
        },
        status: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

export const EFA = mongoose.model('2fa', preMiddleware(EFASchema));