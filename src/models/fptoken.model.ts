import { Document, model, Schema } from 'mongoose';
import { tokenTypes } from '../config/tokens';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface IFPToken extends Document {
  token: string;
  email: string;
  userId: string
  type: string;
  expires?: Date;
}

const fptokenSchema = new Schema<IFPToken>(
  {
    token: {
      type: String,
      required: true,
      index: true
    },
    email:{
      type: String,
      required: true
    },
    userId:{
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: [
        tokenTypes.access,
        tokenTypes.resetPassword,
        tokenTypes.forgotPassword,
        tokenTypes.verifyEmail
      ],
      required: true
    },
    expires: {
      type: Date,
      required: false
    },
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
fptokenSchema.plugin(toJSON);

export const FPToken = model<IFPToken>('forgotpasswordtokens', preMiddleware(fptokenSchema));
