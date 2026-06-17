import Joi from 'joi';

export const getCurrency = Joi.object({
  pagenation: Joi.object().required()
});

export const createCurrency = Joi.object({
  data: Joi.object().required(),
  pagenation: Joi.object().required()
});

export const orderchangeCurrency = Joi.object({
  flag: Joi.boolean().required(),
  data: Joi.object().required(),
  pagenation: Joi.object().required()
});

export const updateCurrency = Joi.object({
  data: Joi.string().required(),
  pagenation: Joi.object().required()
});

export const deleteCurrency = Joi.object({
  _id: Joi.string().required(),
  pagenation: Joi.object().required()
});