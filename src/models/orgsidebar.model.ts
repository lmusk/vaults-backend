import { Document, model, Schema, Model } from 'mongoose';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface IORGSidebar extends Document {
  roles: object;
  navLink: string;
  id: number;
  icon: string;
  title: string;
  status: boolean;
  pid: number;
  children: any;
  order: number;
}

interface OrgSidebarModel extends Model<IORGSidebar> {
  paginate: (filter: object, options?: object) => Promise<boolean>;
}

const orgsidebarSchema = new Schema<IORGSidebar, OrgSidebarModel>(
  {
    roles: {
      type: Object,
      required: true
    },
    navLink: {
      type: String,
      required: true
    },
    id: {
      type: Number,
      required: true
    },
    icon: {
      type: String,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    status: {
      type: Boolean,
      required: true
    },
    pid: {
      type: Number,
      required: true
    },
    children: {
      type: Array,
      default: []
    },
    order: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
orgsidebarSchema.plugin(toJSON);

export const ORGSidebar = model<IORGSidebar, OrgSidebarModel>('orgsidebars', preMiddleware(orgsidebarSchema));
