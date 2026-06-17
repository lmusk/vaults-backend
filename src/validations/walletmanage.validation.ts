import Joi from 'joi';

export const get_allCheckout = Joi.object({
  endDate: Joi.string().required(),
  startDate: Joi.string().required(),
});
