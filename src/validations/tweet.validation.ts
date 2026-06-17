import Joi from 'joi';

export const tweet = Joi.object({
  message: Joi.string().required(),
  id: Joi.number().integer().min(0).required()
});

export const tweetUpdate = {
  body: Joi.object().keys({
    message: Joi.string().required()
  })
};

export const likeTweet = {
  body: Joi.object().keys({
    like: Joi.boolean().required()
  })
};

export const createTweet = {
  body: Joi.array().items(tweet).min(1).required()
};
