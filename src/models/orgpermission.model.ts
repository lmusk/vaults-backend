import { Document, model, Schema, Model } from 'mongoose';
import { paginate, toJSON } from './plugins';
import { Pagination } from 'index';
import preMiddleware from '../utils/pre-middleware';

export interface IOrgPermission extends Document {
  title: string;
  description: string;
  order: number;
  parentId: string;
  id: number;
}

interface OrgPermissionModel extends Model<IOrgPermission> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IOrgPermission>>;
}

const orgpermissionSchema = new Schema<IOrgPermission, OrgPermissionModel>(
  {
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      default: ''
    },
    order: {
      type: Number,
      required: true
    },
    parentId: {
      type: String,
      required: true
    },
    id: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
orgpermissionSchema.plugin(toJSON);
orgpermissionSchema.plugin(paginate);

export const ORGPermission = model<IOrgPermission, OrgPermissionModel>(
  'orgpermissions',
  preMiddleware(orgpermissionSchema)
);
