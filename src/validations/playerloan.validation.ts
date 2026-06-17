import Joi from 'joi';

export const generateCebilOtp = {
  body: Joi.object().keys({
    userId: Joi.string().required()
  })
};

export const createLoan = {
  body: Joi.object().keys({
    purpose: Joi.string().required(),
    months: Joi.number().required(),
    amount: Joi.number().required(),
    interest: Joi.number().required()
  })
};

export const cebilOtp = {
  body: Joi.object().keys({
    userId: Joi.string().required(),
    otpCode: Joi.string().required()
  })
};

export const verifyBank = {
  body: Joi.object().keys({
    accountNumber: Joi.string().required(),
    ifscCode: Joi.string().required(),
    accountHolderName: Joi.string().required()
  })
};
