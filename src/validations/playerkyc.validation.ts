import Joi from 'joi';

export const indianOcr = {
  body: Joi.object().keys({
    userId: Joi.string().required()
  })
};

export const verifyCaptcha = {
  body: Joi.object().keys({
    userId: Joi.string().required(),
    captchaCode: Joi.string().required()
  })
};

export const verifyOtp = {
  body: Joi.object().keys({
    userId: Joi.string().required(),
    otpCode: Joi.string().required()
  })
};

export const verifyPanCode = {
  body: Joi.object().keys({
    userId: Joi.string().required(),
    panCode: Joi.string().required()
  })
};

export const verifyFaceMatch = {
  body: Joi.object().keys({
    userId: Joi.string().required()
  })
};
