import Joi from 'joi';
import { password } from './custom.validation';

export const register = {
  body: Joi.object().keys({
    // firstname: Joi.string().required(),
    // lastname: Joi.string().required(),
    // mobilenumber: Joi.string().required(),
    // positiontaking: Joi.number().required(),
    username: Joi.string().required(),
    password: Joi.string().required(),
    email: Joi.string().required().email(),
  })
};
export const registerPlayer = {
  body: Joi.object().keys({
    firstname: Joi.string().required(),
    lastname: Joi.string().required(),
    mobilenumber: Joi.string().required(),
    // positiontaking: Joi.number().required(),
    username: Joi.string().required(),
    password: Joi.string().required(),
    email: Joi.string().required().email(),
    permissionplayerid: Joi.string().required(),
    currencyid: Joi.string().required()
  })
};

export const saveFinmoId = {
  body: Joi.object().keys({
    player_id: Joi.string().required(),
    finmo_id: Joi.string().required()
  })
};

export const login = {
  body: Joi.object().keys({
    password: Joi.string().required(),
    rememberMe: Joi.boolean(),
    email: Joi.string().required().email()
  })
};

export const forgotpassword = {
  body: Joi.object().keys({
    email: Joi.string().required().email(),
    timezone: Joi.string().required()
  })
};

export const checkToken = {
  body: Joi.object().keys({
    token: Joi.string().required(),
    userId: Joi.string().required(),
  })
};

export const resetPassword = {
  body: Joi.object().keys({
    token: Joi.string().required(),
    userId: Joi.string().required(),
    newPassword: Joi.string().required(),
    timezone: Joi.string().required(),
  })
};

export const logout = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required()
  })
};

export const refreshTokens = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required()
  })
};

export const verifyEmail = {
  query: Joi.object().keys({
    token: Joi.string().required()
  })
};
