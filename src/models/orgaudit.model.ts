import mongoose, { Document, Model, Schema } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getRandomDigit } from '../utils/library';

export interface IOrgAudit extends Document {
  eventType: string;
  description: string;
  userId: Schema.Types.ObjectId;
  loginIP: string;
  id: number;
  changedFrom: string;
  changedTo: string;
  platform: string;
  device: string;
  createdAt: Date;
  updatedAt: Date;
}

interface OrgAuditModel extends Model<IOrgAudit> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IOrgAudit>>;
}

const auditSchema = new mongoose.Schema<IOrgAudit, OrgAuditModel>(
  {
    eventType: {
      type: String,
    },
    description: {
      type: String,
      required: false
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'orgusers',
    },

    id: {
      type: Number,
      default: 0
    },
    loginIP: {
      type: String,
    },
    changedFrom: {
      type: String
    },
    changedTo: {
      type: String
    },
    platform: {
      type: String,
    },
    device: {
      type: String,
    }
  },
  { timestamps: true }
);

// add plugin that converts mongoose to json
auditSchema.plugin(toJSON);
auditSchema.plugin(paginate);

auditSchema.pre<IOrgAudit>('save', async function (next): Promise<void> {
  this.id = getRandomDigit();
  next();
});

export const ORGAudit = mongoose.model<IOrgAudit, OrgAuditModel>('orgaudits', auditSchema);
