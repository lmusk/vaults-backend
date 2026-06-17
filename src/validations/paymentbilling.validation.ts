import Joi from 'joi';


export const process = ({
  body: Joi.object().keys({
    amount: Joi.number().required(),
  })
});
