import express from 'express';
import {
  getPermissions,
  updatePermission,
  getAllPermissions
} from '../../controllers/permissionPlayer.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  getPermission as getPermissionValidation,
  updatePermission as updatePermissionValidation,
} from '../../validations/permissionPlayer.validation';
const route = express.Router();

route.post(
  '/get',
  [verifyUser, validate(getPermissionValidation)],
  getPermissions
);

route.get('/allget', getAllPermissions);

route.post(
  '/update',
  [verifyUser, validate(updatePermissionValidation)],
  updatePermission
);

export default route;
