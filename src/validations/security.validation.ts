import Joi from 'joi';

export const getSecurity = Joi.object({
    pagenation: Joi.object().required(),
    query: Joi.object().required(),
});

export const editSecurity = Joi.object({
    data: Joi.object().required(),
});
