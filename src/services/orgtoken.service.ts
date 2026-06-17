import moment from 'moment';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import httpStatus from 'http-status';

import config from '../config/config';
import { tokenTypes } from '../config/tokens';

import ApiError from '../utils/apierror';
import { getByEmail } from './orguser.service';
import { IUser, ORGToken, IOrgToken, FPToken, IFPToken } from '../models';

/**
 * Generate token
 * @param {Types.ObjectId} userId
 * @param {Moment} expires
 * @param {string} type
 * @param {string} [secret]
 * @returns {string}
 */
export const generateToken = (
  userId: Types.ObjectId,
  expires: moment.Moment,
  type: string,
  secret = config.jwt.secret
): string => {
  const payload = {
    sub: userId,
    iat: moment().unix(),
    type,
    isOrg: true
  };
  return jwt.sign(payload, secret);
};

/**
 * Save a token
 * @param {string} token
 * @param {Types.ObjectId} userId
 * @param {Moment} expires
 * @param {string} type
 * @param {boolean} [blacklisted]
 * @returns {Promise<IOrgToken>}
 */
export const saveToken = (
  token: string,
  userId: Types.ObjectId,
  expires: moment.Moment,
  type: string,
  blacklisted = false
): Promise<IOrgToken> => {
  return ORGToken.create({ token, user: userId, type, blacklisted });
};

/**
 * Verify token and return token doc (or throw an error if it is not valid)
 * @param {string} token
 * @param {string} type
 * @returns {Promise<IOrgToken>}
 */
export const verifyToken = async (
  token: string,
  type: string
): Promise<IOrgToken> => {
  try {
    const tokens = token.split('Bearer ')[1];
    const payload = jwt.verify(tokens, config.jwt.secret);
    const tokenDoc: any = await ORGToken.findOne({
      token: tokens,
      type,
      user: payload.sub,
      blacklisted: false
    }).populate({
      path: 'user',
      populate: [
        {
          path: 'permissionId',
          model: 'permissions'
        }
      ]
    }).lean();
    if (!tokenDoc) {
      return null;
    }
    return tokenDoc;
  } catch (error) {
    return null;
  }
};

/**
 * Generate auth tokens
 * @param {User} user
 * @returns {Promise<Object>}
 */
export const generateAuthTokens = async (user: IUser): Promise<string> => {
  const accessToken = generateToken(user._id as Types.ObjectId, moment(), tokenTypes.access);
  await saveToken(accessToken, user._id as Types.ObjectId, moment(), tokenTypes.access);
  return accessToken;
};

/**
 * Generate reset password token
 * @param {string} email
 * @returns {Promise<string>}
 */
export const generateResetPasswordToken = async (
  email: string
): Promise<string> => {
  const user = await getByEmail(email);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No users found with this email');
  }
  const expires = moment().add(
    config.jwt.resetPasswordExpirationMinutes,
    'minutes'
  );
  const resetPasswordToken = generateToken(
    user._id as Types.ObjectId,
    expires,
    tokenTypes.resetPassword
  );
  await saveToken(
    resetPasswordToken,
    user._id as Types.ObjectId,
    expires,
    tokenTypes.resetPassword
  );
  return resetPasswordToken;
};

/**
 * Generate verify email token
 * @param {User} user
 * @returns {Promise<string>}
 */
export const generateVerifyEmailToken = async (
  user: IUser
): Promise<string> => {
  const expires = moment().add(
    config.jwt.verifyEmailExpirationMinutes,
    'minutes'
  );
  const verifyEmailToken = generateToken(
    user._id as Types.ObjectId,
    expires,
    tokenTypes.verifyEmail
  );
  await saveToken(verifyEmailToken, user._id as Types.ObjectId, expires, tokenTypes.verifyEmail);
  return verifyEmailToken;
};

export const removeToken = (user: IUser): Promise<any> => {
  return ORGToken.findOneAndDelete({ user: user._id });
};
