import moment from 'moment';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import httpStatus from 'http-status';

import config from '../config/config';
import { tokenTypes } from '../config/tokens';

import ApiError from '../utils/apierror';
import { getByEmail } from './playermanage.service';
import { IPlayer, PlayerToken, IPlayerToken } from '../models';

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
    sub: String(userId),
    iat: moment().unix(),
    type
  };
  return jwt.sign(payload, secret, { expiresIn: 2592000 });
};

/**
 * Save a token
 * @param {string} token
 * @param {Types.ObjectId} userId
 * @param {Moment} expires
 * @param {string} type
 * @param {boolean} [blacklisted]
 * @returns {Promise<IPlayerToken>}
 */
export const saveToken = (
  token: string,
  userId: Types.ObjectId,
  expires: moment.Moment,
  type: string,
  blacklisted: boolean = false
): Promise<IPlayerToken> => {
  return PlayerToken.create({
    token,
    user: userId,
    type,
    blacklisted
  });
};

/**
 * Verify token and return token doc (or throw an error if it is not valid)
 * @param {string} token
 * @param {string} type
 * @returns {Promise<IPlayerToken>}
 */
export const verifyToken = async (
  token: string,
  type: string
): Promise<IPlayerToken> => {
  try {
    const tokens = token.split('Bearer ')[1];
    const payload = jwt.verify(tokens, config.jwt.secret);
    const tokenDoc = await PlayerToken.findOne({
      token: tokens,
      type,
      user: payload.sub,
      blacklisted: false
    }).populate({
      path: "user",
      populate: [{
        path: "currencyid",
        model: "currencylist"
      },
      {
        path: "permissionplayerid",
        model: "permissions_player"
      }]
    });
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
 * @param {IPlayer} player
 * @returns {Promise<string>}
 */
export const generateAuthTokens = async (player: IPlayer): Promise<string> => {
  const accessToken = generateToken(player._id as Types.ObjectId, moment(), tokenTypes.access);
  await saveToken(accessToken, player._id as Types.ObjectId, moment(), tokenTypes.access);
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
 * @param {IPlayer} player
 * @returns {Promise<string>}
 */
export const generateVerifyEmailToken = async (
  player: IPlayer
): Promise<string> => {
  const expires = moment().add(
    config.jwt.verifyEmailExpirationMinutes,
    'minutes'
  );
  const verifyEmailToken = generateToken(
    player._id as Types.ObjectId,
    expires,
    tokenTypes.verifyEmail
  );
  await saveToken(
    verifyEmailToken,
    player._id as Types.ObjectId,
    expires,
    tokenTypes.verifyEmail
  );
  return verifyEmailToken;
};

export const removeToken = (player: IPlayer): Promise<any> => {
  return PlayerToken.findOneAndDelete({ user: player._id });
};
