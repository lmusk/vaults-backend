import mongoose, { Document, Model } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins/_index';
import preMiddleware from '../utils/pre-middleware';

export interface transitionModelType extends Document {
  pspName: string; //PSP Name (who receive the API Request from Vaults)
  transactionId: string; //API Request Created Timestamp(Request created Timestamp is created when requesting)
  previousCheckedDate: Date; //API Request URL
  previousStatus: string; //Vaults Callback URL
  currentStatus: string; //API Response sent from PSP
}

interface transitionType extends Model<transitionModelType> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<transitionModelType>>;
}

const transitionSchema = new mongoose.Schema<
  transitionModelType,
  transitionType
>(
  {
    pspName: {
      //PSP Name
      // required: true,
      type: String
    },
    transactionId: {
      //API Request URL
      // required: true,
      type: String
    },
    previousCheckedDate: {
      //API Request sent to PSP
      type: Date
    },
    previousStatus: {
      //Vaults Callback URL
      type: String
    },
    currentStatus: {
      //API Response sent from PSP
      // required: true,
      type: String
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
transitionSchema.plugin(toJSON);
transitionSchema.plugin(paginate);

export const transition_audit = mongoose.model<
  transitionModelType,
  transitionType
>('transition_audit', preMiddleware(transitionSchema));
