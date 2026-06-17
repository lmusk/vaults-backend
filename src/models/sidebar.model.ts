import { Document, model, Schema, Model } from 'mongoose';
import { toJSON } from './plugins';
import preMiddleware from '../utils/pre-middleware';

export interface ISidebar extends Document {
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

interface SidebarModel extends Model<ISidebar> {
  paginate: (filter: object, options?: object) => Promise<boolean>;
}

const sidebarSchema = new Schema<ISidebar, SidebarModel>(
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
sidebarSchema.plugin(toJSON);

export const Sidebar = model<ISidebar, SidebarModel>('sidebars', preMiddleware(sidebarSchema));
