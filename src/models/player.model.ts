import mongoose, { Document, Model, Schema, Types } from 'mongoose';
import validator from 'validator';
import bcrypt from 'bcryptjs';
import { Pagination } from '../types';
import { toJSON, paginate } from './plugins';
import { joinDevices, status } from '../config/status';
import { getIndiatime } from '../utils/time';
import { getRandomDigit } from '../utils/library';
import preMiddleware from '../utils/pre-middleware';

export interface IPlayer extends Document {
  username: string;
  email: string;
  password: string;
  firstname: string;
  lastname: string;
  mobilenumber: string;
  status: string;
  isDelete: boolean;
  joinDevice: string;
  id: number;
  credit: number;
  finmo_id: string;
  currencyid: Types.ObjectId;
  permissionplayerid: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
  ip: string;
  isPasswordMatch: (password: string) => Promise<boolean>;
}

interface PlayerModel extends Model<IPlayer> {
  isEmailTaken: (email: string, excludeUserId?: string) => Promise<boolean>;
  isUsernameTaken: (
    username: string,
    excludeUserId?: string
  ) => Promise<boolean>;
  isMobilenumberTaken: (
    username: string,
    excludeUserId?: string
  ) => Promise<boolean>;

  paginate: (filter: object, options?: object) => Promise<Pagination<IPlayer>>;
}

const playerSchema = new mongoose.Schema<IPlayer, PlayerModel>({
  username: {
    type: String,
    required: true,
    trim: true
  },
  id: {
    type: Number,
    default: 0
  },
  credit: {
    type: Number,
    default: 0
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
    trim: true,
    minlength: 6,
    private: true // used by the toJSON plugin
  },
  firstname: {
    type: String,
    // required: true,
    trim: true
  },
  lastname: {
    type: String,
    // required: true,
    trim: true
  },
  mobilenumber: {
    type: String,
    required: false,
    trim: true
  },

  status: {
    type: String,
    enum: status,
    default: status[1]
  },

  isDelete: {
    type: Boolean,
    default: false
  },
  joinDevice: {
    type: String,
    enum: joinDevices,
    default: joinDevices[0]
  },
  permissionplayerid: { type: Schema.Types.ObjectId, ref: 'permissions_player', required: true },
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

  finmo_id: {
    type: String,
    default: ''
  },

  currencyid: { type: Schema.Types.ObjectId, ref: 'currencylist', required: true },

});

// add plugin that converts mongoose to json
playerSchema.plugin(toJSON);
playerSchema.plugin(paginate);
playerSchema.index({ username: 1, email: 1, mobilenumber: 1, permissionplayerid: 1, currency_id: 1 });

playerSchema.statics.isEmailTaken = async function (
  email: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({ email, _id: { $ne: excludeUserId } });
  return !!user;
};

playerSchema.statics.isUsernameTaken = async function (
  username: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({ username, _id: { $ne: excludeUserId } });
  return !!user;
};

playerSchema.statics.isMobilenumberTaken = async function (
  mobilenumber: string,
  excludeUserId?: string
): Promise<boolean> {
  const user = await this.findOne({
    mobilenumber,
    _id: { $ne: excludeUserId }
  });
  return !!user;
};
playerSchema.methods.isPasswordMatch = async function (
  password: string
): Promise<boolean> {
  const user = this as IPlayer;
  return bcrypt.compare(password, user.password);
};

playerSchema.pre<IPlayer>('save', async function (next): Promise<void> {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 8);
  }
  this.id = getRandomDigit();
  // this.createdAt = getIndiatime();
  // this.updatedAt = getIndiatime();
  next();
});

export const Player = mongoose.model<IPlayer, PlayerModel>(
  'players',
  preMiddleware(playerSchema)
);
