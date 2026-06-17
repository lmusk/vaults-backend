import { Document, model, Schema, Model } from 'mongoose';
import { paginate, toJSON } from './plugins';
import { Pagination } from 'index';
import preMiddleware from '../utils/pre-middleware';

export interface IPermissionPlayer extends Document {
  title: string;
  id: number;
}

interface PermissionUserModel extends Model<IPermissionPlayer> {
  paginate: (
    filter: object,
    options?: object
  ) => Promise<Pagination<IPermissionPlayer>>;
}

const permissionSchema = new Schema<IPermissionPlayer, PermissionUserModel>(
  {
    title: {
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
permissionSchema.plugin(toJSON);
permissionSchema.plugin(paginate);

export const PermissionPlayer = model<IPermissionPlayer, PermissionUserModel>(
  'permissions_player',
  preMiddleware(permissionSchema)
);
