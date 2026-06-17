import Joi from 'joi';

export const create = ({
  body: Joi.object().keys({
    name: Joi.string().required(),
  })
});

export const delete_ = ({
  body: Joi.object().keys({
    _id: Joi.string().required(),
  })
});

export const update = ({
  body: Joi.object().keys({
    name: Joi.string().required(),
    _id: Joi.string().required(),
  })
});
