import mongoose, { Document, Model, Schema } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getIndiatime } from '../utils/time';
import { getRandomDigit } from '../utils/library';

export interface IAudit extends Document {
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
  isOrg?: boolean;
}

interface AuditModel extends Model<IAudit> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IAudit>>;
}

const auditSchema = new mongoose.Schema<IAudit, AuditModel>(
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
      ref: 'users',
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

auditSchema.pre<IAudit>('save', async function (next): Promise<void> {
  this.id = getRandomDigit();

  // this.createdAt = getIndiatime();
  // this.updatedAt = getIndiatime();
  next();
});

export const Audit = mongoose.model<IAudit, AuditModel>('audits', auditSchema);
