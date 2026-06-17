import express from 'express';
import {
  getAllUsers,
  getUsers,
  createUser,
  deleteUser,
  updateUser,
  reset,
  is_currentpassword,
  clear_twostep,
  enable_twostep,
  updateProfile,
  uploadAvatar,
  deleteUserProfile,
  reset_expdate,
  change_checkerstatus,
  export_customer,
  getOrgUsers,
  getOrgCustomers,
  getOrgAdminUsers,
  getOrgMembers
} from '../../controllers/usermanage.controller';

import {
  getAllUsers as orggetAllUsers,
  getUsers as orggetUsers,
  createUser as orgcreateUser,
  deleteUser as orgdeleteUser,
  updateUser as orgupdateUser,
  reset as orgreset,
  is_currentpassword as orgisCurrentPassword,
  clear_twostep as orgclear_twostep,
  enable_twostep as orgenable_twost,
  updateProfile as orgupdateProfile,
  uploadAvatar as orguploadAvatar,
  deleteUserProfile as orgdeleteUserProfile,
  reset_expdate as orgreset_expdate,
  change_checkerstatus as orgchange_checkerstatus,
  export_customer as orgexport_customer,
} from '../../controllers/orgusermanage.controller';

import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';

import {
  getUsers as getUsersValidation,
  createUser as createUserValidation,
  updateUser as updateUserValidation,
  deleteUser as deleteUserValidation,
  resetUserPass as resetUserPassValidation,
  isCurrentPassword as isCurrentPasswordValidation,
  clearTwostepUser as clearTwostepUserValidation,
  enableTwopstepUser as enableTwopstepUserValidation,
  resetUserExp as resetUserExpValidation,
  changeCheckerStatus as changeCheckerStatusValidation
} from '../../validations/usermanage.validation';
import multer from 'multer';
import { storage } from '../../middlewares/upload';
import { imageMulti } from '../../utils/library';

const route = express.Router();

route.get('/get_org_adminusers', verifyUser, getOrgAdminUsers);
route.get('/get_org_users', verifyUser, getOrgUsers);
route.get('/get_org_customers', verifyUser, getOrgCustomers);
route.post('/get_org_members', verifyUser, getOrgMembers);

route.get('/getall', verifyUser, getAllUsers);
route.post('/get', [verifyUser, validate(getUsersValidation)], getUsers);
route.post('/create', [verifyUser, validate(createUserValidation)], createUser);
route.post('/update', [verifyUser, validate(updateUserValidation)], updateUser);
route.post('/delete', [verifyUser, validate(deleteUserValidation)], deleteUser);
route.post('/delete_profile', [verifyUser], deleteUserProfile);
route.post('/resetpass', [verifyUser, validate(resetUserPassValidation)], reset);
route.post('/update_profile', [verifyUser, validate(resetUserPassValidation)], updateProfile);
route.post('/reset_expdate', [verifyUser, validate(resetUserExpValidation)], reset_expdate);
route.post('/upload_avatar', verifyUser, multer({ storage }).any(), imageMulti, uploadAvatar);
route.post('/is_currentpassword', [verifyUser, validate(isCurrentPasswordValidation)], is_currentpassword);
route.post('/clear_twostep', [verifyUser, validate(clearTwostepUserValidation)], clear_twostep);
route.post('/enable_twostep', [verifyUser, validate(enableTwopstepUserValidation)], enable_twostep);
route.post('/change_checkerstatus', [verifyUser, validate(changeCheckerStatusValidation)], change_checkerstatus);
route.post('/export_customer', [verifyUser, validate(changeCheckerStatusValidation)], export_customer);

route.get('/orggetall', verifyUser, orggetAllUsers);
route.post('/orgget', [verifyUser, validate(getUsersValidation)], orggetUsers);
route.post('/orgcreate', [verifyUser, validate(createUserValidation)], orgcreateUser);
route.post('/orgupdate', [verifyUser, validate(updateUserValidation)], orgupdateUser);
route.post('/orgdelete', [verifyUser, validate(deleteUserValidation)], orgdeleteUser);
route.post('/orgdelete_profile', [verifyUser], orgdeleteUserProfile);
route.post('/orgresetpass', [verifyUser, validate(resetUserPassValidation)], orgreset);
route.post('/orgupdate_profile', [verifyUser, validate(resetUserPassValidation)], orgupdateProfile);
route.post('/orgreset_expdate', [verifyUser, validate(resetUserExpValidation)], orgreset_expdate);
route.post('/orgupload_avatar', verifyUser, multer({ storage }).any(), imageMulti, orguploadAvatar);
route.post('/orgis_currentpassword', [verifyUser, validate(isCurrentPasswordValidation)], orgisCurrentPassword);
route.post('/orgclear_twostep', [verifyUser, validate(clearTwostepUserValidation)], orgclear_twostep);
route.post('/orgenable_twostep', [verifyUser, validate(enableTwopstepUserValidation)], orgenable_twost);
route.post('/orgchange_checkerstatus', [verifyUser, validate(changeCheckerStatusValidation)], orgchange_checkerstatus);
route.post('/orgexport_customer', [verifyUser, validate(changeCheckerStatusValidation)], orgexport_customer);

export default route;
