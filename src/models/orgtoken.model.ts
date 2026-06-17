import { Document, model, Schema } from 'mongoose';
import { tokenTypes } from '../config/tokens';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface IOrgToken extends Document {
  token: string;
  user: Schema.Types.ObjectId;
  type: string;
  expires?: Date;
  blacklisted: boolean;
}

const orgtokenSchema = new Schema<IOrgToken>(
  {
    token: {
      type: String,
      required: true,
      index: true
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'orgusers',
      required: true
    },
    type: {
      type: String,
      enum: [
        tokenTypes.access,
        tokenTypes.resetPassword,
        tokenTypes.verifyEmail
      ],
      required: true
    },
    expires: {
      type: Date,
      required: false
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
orgtokenSchema.plugin(toJSON);

export const ORGToken = model<IOrgToken>('orgtokens', preMiddleware(orgtokenSchema));
