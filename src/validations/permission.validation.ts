import Joi from 'joi';

export const createPermission = Joi.object({
  parentId: Joi.string().required(),
  title: Joi.string().required(),
  pagenation: Joi.object().required()
});

export const getPermission = Joi.object({
  pagenation: Joi.object().required()
});

export const updatePermission = Joi.object({
  _id: Joi.string().required(),
  parentId: Joi.string().required(),
  title: Joi.string().required(),
  pagenation: Joi.object().required()
});

export const resetUserPassPermission = Joi.object({
  _id: Joi.string().required(),
  password: Joi.string().required()
});

export const deletePermission = Joi.object({
  _id: Joi.string().required(),
  pagenation: Joi.object().required()
});

export const orderUpdatePermission = Joi.object({
  _id: Joi.string().required(),
  action: Joi.string().required(),
  pagenation: Joi.object().required()
});
