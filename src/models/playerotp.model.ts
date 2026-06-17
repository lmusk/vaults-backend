import { Document, model, Schema } from 'mongoose';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface IPlayerOTP extends Document {
  otp: number;
  mobilenumber: string;
  messageId: string;
  type: string;
  expires: Date;
  blacklisted: boolean;
}

const playerOtpSchema = new Schema<IPlayerOTP>(
  {
    otp: {
      type: Number,
      required: true,
      index: true
    },
    mobilenumber: {
      type: String,
      required: true
    },
    messageId: {
      type: String,
      required: true
    },
    expires: {
      type: Date,
      required: true
    },
    blacklisted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
playerOtpSchema.plugin(toJSON);

export const PlayerOTP = model<IPlayerOTP>(
  'playerotps',
  preMiddleware(playerOtpSchema)
);
