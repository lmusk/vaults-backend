import { Document, model, Schema } from 'mongoose';
import { tokenTypes } from '../config/tokens';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface IToken extends Document {
  token: string;
  user: Schema.Types.ObjectId;
  type: string;
  expires?: Date;
  blacklisted: boolean;
}

const tokenSchema = new Schema<IToken>(
  {
    token: {
      type: String,
      required: true,
      index: true
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'users',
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
tokenSchema.plugin(toJSON);

export const Token = model<IToken>('tokens', preMiddleware(tokenSchema));
