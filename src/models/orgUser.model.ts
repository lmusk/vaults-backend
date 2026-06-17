import bcrypt from 'bcryptjs';
import validator from 'validator';
import mongoose, { Schema, Document, Model, Types } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins';
import { getIndiatime } from '../utils/time';
import { getRandomDigit } from '../utils/library';
import {
  joinDevices,
  status,
  CustomerType,
  GroupType,
} from '../config/status';
import preMiddleware from '../utils/pre-middleware';

export interface IORGUser extends Document {
  selected_client: string;
  username: string;
  email: string;
  password: string;
  password_expired_at?: Date;
  twostep: boolean;
  is_kyc_completed: boolean;
  firstname: string;
  lastname: string;
  middlename?: string;
  dateofbirth: Date;
  gender?: string;
  address1: string;
  address2: string;
  door_building_num: string;
  postal_code: string;
  country_code: string;
  country_state_name: string;
  city_name: string;
  nationality_code: string;
  status: string;
  mobilenumber: string;
  positiontaking: number;
  isDelete: boolean;
  joinDevice: string;
  permissionId: Types.ObjectId;
  commission: number;
  createdby: string;
  customerType: string;
  groupType: string;
  // bankAccount: Schema.Types.ObjectId;
  id: string;
  createdAt: Date;
  updatedAt: Date;
  image: any;
  ip: string;
  countryCode: string; //user's country code(e.g Ukraine(UK)).
  isPasswordMatch: (password: string) => Promise<boolean>;
  isChecker: boolean;
  orguser_id: Types.ObjectId;
  billing_id:Types.ObjectId;
  registnumber: string
}

interface OrgUserModel extends Model<IORGUser> {
  isEmailTaken: (email: string, excludeUserId?: string) => Promise<boolean>;
  isUsernameTaken: (
    username: string,
    excludeUserId?: string
  ) => Promise<boolean>;
  isMobilenumberTaken: (
    username: string,
    excludeUserId?: string
  ) => Promise<boolean>;

  paginate: (filter: object, options?: object) => Promise<Pagination<IORGUser>>;
}

const userSchema = new mongoose.Schema<IORGUser, OrgUserModel>(
  {
    selected_client: {
      type: String,
      default:""
      // required: true,
      // enum: ClientType
    },
    username: {
      type: String,
      required: true,
      trim: true
    },
    id: {
      type: String,
      default: '0'
    },
    registnumber: {
      type: String,
      required: false
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate(value: string): void {
        if (!validator.isEmail(value)) {
          throw new Error('Invalid email');
        }
      }
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      private: true // used by the toJSON plugin
    },
    password_expired_at: {
      type: Date,
      default: null
      // required: true,
    },
    firstname: {
      type: String,
      required: false,
      trim: true
    },
    lastname: {
      type: String,
      required: false,
      trim: true
    },
    middlename: {
      type: String,
      required: false,
      trim: true
    },
    dateofbirth: {
      type: Date,
      required: true,
      trim: true
    },
    gender: {
      type: String,
      required: false,
      trim: true
    },
    address1: {
      type: String,
      required: true,
      trim: true
    },
    address2: {
      type: String,
      required: true,
      trim: true
    },
    door_building_num: {
      type: String,
      required: false,
      trim: true
    },
    postal_code: {
      type: String,
      required: true,
      trim: true
    },
    country_code: {
      type: String,
      required: true,
      trim: true
    },
    country_state_name: {
      type: String,
      required: false,
      trim: true
    },
    city_name: {
      type: String,
      default: ''
      // trim: true
    },
    nationality_code: {
      type: String,
      // required: true,
      trim: true
    },
    mobilenumber: {
      type: String,
      required: false,
      trim: true
    },
    createdby: {
      type: String,
      required: false
    },
    status: {
      type: String,
      enum: status,
      default: status[0]
    },
    commission: {
      type: Number,
      required: true,
      default: 0
    },
    positiontaking: {
      type: Number,
      default: 0
    },
    is_kyc_completed: {
      type: Boolean,
      default: false
    },
    isDelete: {
      type: Boolean,
      default: false
    },
    twostep: {
      type: Boolean,
      default: false
    },
    joinDevice: {
      type: String,
      enum: joinDevices,
      default: joinDevices[0]
    },
    customerType: {
      type: String,
      required: true,
      enum: CustomerType
    },
    groupType: {
      type: String,
      required: true,
      enum: GroupType
    },
    permissionId: { type: Schema.Types.ObjectId, ref: 'orgpermissions', required: true },
    billing_id: { type: Schema.Types.ObjectId, ref: 'organizationbillings' },
    createdAt: {
      type: Date,
      required: false
    },
    updatedAt: {
      type: Date,
      required: false
    },
    ip: {
      type: String,
      default: ''
    },
    countryCode: {
      type: String,
      default: 'IN',
      required: true
    },
    image: {
      type: String,
      default: ''
    },
    isChecker: {
      type: Boolean,
      default: false,
      required: true
    },
    orguser_id: { type: Schema.Types.ObjectId, ref: 'orgusers',  },

  },
  {
    timestamps: true
  }
);

// add plugin that converts mongoose to json
userSchema.plugin(toJSON);
userSchema.plugin(paginate);
userSchema.index({ username: 1, email: 1, mobilenumber: 1, permissionId: 1 });

userSchema.statics.isEmailTaken = async function (
  email: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({ email, _id: { $ne: excludeUserId } });
  return !!user;
};

userSchema.statics.isUsernameTaken = async function (
  username: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({ username, _id: { $ne: excludeUserId } });
  return !!user;
};

userSchema.statics.isMobilenumberTaken = async function (
  mobilenumber: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({
    mobilenumber,
    _id: { $ne: excludeUserId }
  });
  return !!user;
};

userSchema.statics.isMobilenumberTaken = async function (
  mobilenumber: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({
    mobilenumber,
    _id: { $ne: excludeUserId }
  });
  return !!user;
};

userSchema.methods.isPasswordMatch = async function (
  password: string
): Promise<boolean> {
  const user = this as IORGUser;
  return bcrypt.compare(password, user.password);
};

userSchema.pre<IORGUser>('save', async function (next): Promise<void> {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 8);
  }
  this.id = getRandomDigit().toString();
  // this.createdAt = getIndiatime();
  // this.updatedAt = getIndiatime();
  this.password_expired_at = new Date(
    new Date().valueOf() + 90 * 24 * 60 * 60 * 1000
  );
  next();
});

export const ORGUser = mongoose.model<IORGUser, OrgUserModel>(
  'orgusers',
  preMiddleware(userSchema)
);
