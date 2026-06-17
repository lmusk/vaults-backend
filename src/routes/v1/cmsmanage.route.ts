import express from 'express';
import {
  get_available_download,
  get_ui_role_config,
  set_ui_role_config,
  export_UI_role,
  upload_logo,
  get_cmsconfig_type,
  orgget_ui_role_config,
  orgset_ui_role_config,
  orgexport_UI_role
} from '../../controllers/cmsmanage.controller';
import { verifyUser } from '../../middlewares/auth';
import { imageMulti } from '../../utils/library';
import multer from 'multer';
import { storage } from '../../middlewares/upload';

const route = express.Router();

route.post('/get_ui_role_config', verifyUser, get_ui_role_config);
route.post('/set_ui_role_config', verifyUser, set_ui_role_config);
route.post('/export_UI_role', verifyUser, export_UI_role);

route.post('/orgget_ui_role_config', verifyUser, orgget_ui_role_config);
route.post('/orgset_ui_role_config', verifyUser, orgset_ui_role_config);
route.post('/orgexport_UI_role', verifyUser, orgexport_UI_role);

route.post('/get_available_download', verifyUser, get_available_download);
route.post('/get_cmsconfig_type', verifyUser, get_cmsconfig_type);
route.post('/upload_logo', verifyUser, multer({ storage }).any(), imageMulti, upload_logo);

export default route;
