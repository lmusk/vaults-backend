import Joi from 'joi';

export const getBpayinfo = Joi.object({
  pagenation: Joi.object().required(),
  query: Joi.object().required(),
});

export const createBpayinfo = Joi.object({
  pagenation: Joi.object().required(),
  BpayInfo: Joi.object().required()
});

export const exportBpayinfo = Joi.object({
  type: Joi.string().required(),
});
