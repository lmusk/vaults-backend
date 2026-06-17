import Joi from 'joi';

export const createSidebar = Joi.object({
  icon: Joi.string().required(),
  title: Joi.string().required(),
  navLink: Joi.string().required(),
  pid: Joi.string().required(),
  roles: Joi.object().required(),
  status: Joi.boolean().required()
});

export const updateSidebar  = Joi.object({
  _id: Joi.string().required(),
  item: {
    icon: Joi.string().required(),
    title: Joi.string().required(),
    navLink: Joi.string().required(),
    pid: Joi.string().required(),
    roles: Joi.object().required(),
    status: Joi.boolean().required()
  }
});

export const deleteSidebar = Joi.object({
  _id: Joi.string().required()
});

export const orderUpdateSidebar  = Joi.object({
  _id: Joi.string().required(),
  action: Joi.string().required()
});
