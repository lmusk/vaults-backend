import Joi from 'joi';

export const getPlayers = Joi.object({
  pagenation: Joi.object().required()
});

export const createPlayer = Joi.object({
  pagenation: Joi.object().required(),
  user: Joi.object().required()
});

export const updatePlayer = Joi.object({
  pagenation: Joi.object().required(),
  user: Joi.object().required()
});

export const deletePlayer = Joi.object({
  pagenation: Joi.object().required(),
  _id: Joi.string().required()
});
export const resetPlayerPass = Joi.object({
  _id: Joi.string().required(),
  password: Joi.string().required()
});

export const changecreditplayer = Joi.object({
  pagenation: Joi.object().required(),
  _id: Joi.string().required(),
  credit: Joi.string().required()
});
