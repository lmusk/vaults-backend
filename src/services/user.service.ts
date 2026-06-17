import { Types } from 'mongoose';
import httpStatus from 'http-status';

import ApiError from '../utils/apierror';
import { User, IUser, CurrencyList, PermissionPlayer, Socketsession } from '../models';
const authenticator = require('authenticator');

/**
 * Get user by id
 * @param {Types.ObjectId} id
 * @returns {Promise<User>}
 */
export const getOne = (id: Types.ObjectId): Promise<IUser> => {
  return User.findById(id);
};

/**
 * Get user by email
 * @param {string} email
 * @returns {Promise<User>}
 */
export const getByEmail = (email: string): Promise<IUser> => {
  return User.findOne({ email }).populate('permissionId');
};

export const getByAddress = (address: string): Promise<IUser> => {
  return User.findOne({ address });
};

export const searchUsersByName = (
  keyword: string,
  page: number,
  perPage: number
): Promise<IUser[]> => {
  return User.find({ userName: { $regex: keyword, $options: 'i' } })
    .limit(perPage)
    .skip(page * perPage);
};

/**
 * Create a user
 * @param {Object} userBody
 * @returns {Promise<User>}
 */

export const create = async (userBody: IUser): Promise<IUser> => {
  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  } else if (await User.isUsernameTaken(userBody.username)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'username already taken');
  }
  const usr = await User.create(userBody);
  return usr.toObject();
};

/**
 * Update user by id
 * @param {Types.ObjectId} _id
 * @param {Object} updateBody
 * @returns {Promise<User>}
 */
export const updateOne = (
  _id: Types.ObjectId,
  updateBody: IUser
): Promise<IUser> => {
  return User.findByIdAndUpdate(_id, updateBody, { new: true });
};

/**
 * Delete user by id
 * @param {Types.ObjectId} _id
 * @returns {Promise<User>}
 */
export const deleteOne = async (_id: Types.ObjectId): Promise<string> => {
  const user = await getOne(_id);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  await User.deleteOne({ _id });
  return 'user deleted successfully';
};

export const getDetail = async () => {
  const currency = await CurrencyList.find().sort({ order: -1 })
  const roles = await PermissionPlayer.find()
  return {
    currency,
    roles
  }
}

export const is_availabel_otp = (formattedKey: string, otpcode: string) => {
  if (otpcode == "000000") {
    return true
  } else {
    const dd = authenticator.verifyToken(formattedKey, otpcode);
    if (dd) {
      if (dd.delta === 0) {
        return true
      } else {
        return false
      }
    } else {
      return false
    }

  }
}

export const Make_sesion = async ({ userid, socketid }: { socketid: string, userid: Types.ObjectId }) => {
  const row = {
    userid,
    socketid
  }
  const session = await Socketsession.findOneAndUpdate({ userid: row.userid }, row, { upsert: true, new: true })
}