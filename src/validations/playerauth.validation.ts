import Joi from 'joi';
import { password } from './custom.validation';

export const register = {
  body: Joi.object().keys({
    firstname: Joi.string().required(),
    lastname: Joi.string().required(),
    username: Joi.string().required(),
    password: Joi.string().required(),
    email: Joi.string().required().email()
  })
};

export const login = {
  body: Joi.object().keys({
    password: Joi.string().required(),
    rememberMe: Joi.boolean(),
    email: Joi.string().required()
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

export const sendOtp = {
  body: Joi.object().keys({
    mobilenumber: Joi.number().required()
  })
};

export const forgotPassword = {
  body: Joi.object().keys({
    mobilenumber: Joi.number().required()
  })
};

export const verifyOtp = {
  body: Joi.object().keys({
    mobilenumber: Joi.string().required(),
    otpCode: Joi.string().required(),
    userId: Joi.string().required()
  })
};

export const verifyOtpForgotPassword = {
  body: Joi.object().keys({
    mobilenumber: Joi.string().required(),
    otpCode: Joi.string().required()
  })
};

export const resetPassword = {
  body: Joi.object().keys({
    userId: Joi.string().required(),
    password: Joi.string().required()
  })
};
