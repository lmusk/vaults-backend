import Joi from 'joi';

export const getMss_aggrement = Joi.object({
    pagenation: Joi.object().required(),
    query: Joi.object().required(),
});