import Joi from 'joi';

export const getUsers = Joi.object({
  pagenation: Joi.object().required()
});

export const createUser = Joi.object({
  pagenation: Joi.object().required(),
  user: Joi.object().required()
});

export const updateUser = Joi.object({
  pagenation: Joi.object().required(),
  user: Joi.object().required()
});

export const deleteUser = Joi.object({
  pagenation: Joi.object().required(),
  _id: Joi.string().required()
});

export const resetUserPass = Joi.object({
  _id: Joi.string().required(),
  password: Joi.string().required()
});

export const resetUserExp = Joi.object({
  _id: Joi.string().required(),
  password_expired_at: Joi.string().required()
});

export const isCurrentPassword = Joi.object({
  password: Joi.string().required()
});

export const clearTwostepUser = Joi.object({
  pagenation: Joi.object().required(),
  _id: Joi.string().required()
});

export const enableTwopstepUser = Joi.object({
  pagenation: Joi.object().required(),
  _id: Joi.string().required(),
  twostep: Joi.boolean().required(),
});

export const changeCheckerStatus = Joi.object({
  _id: Joi.string().required(),
  pagination: Joi.object().required(),
});