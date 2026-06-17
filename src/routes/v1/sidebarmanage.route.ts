import express from 'express';
import {
  createSidebar,
  deleteSidebar,
  getSidebars,
  getSidebarsByUser,
  orderUpdateSidebar,
  updateSidebar
} from '../../controllers/sidebarmanage.controller';

import {
  createSidebar as orgcreateSidebar,
  deleteSidebar as orgdeleteSidebar,
  getSidebars as orggetSidebars,
  getSidebarsByUser as orggetSidebarsByUser,
  orderUpdateSidebar as orgorderupdateSidebar,
  updateSidebar as orgupdateSidebar
} from '../../controllers/orgsidebarmanage.controller';

import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  createSidebar as createSidebarValidation,
  updateSidebar as updateSidebarValidation,
  deleteSidebar as deleteSidebarValidation,
  orderUpdateSidebar as orderUpdateSidebarValidation
} from '../../validations/sidebarmanage.validation';

const route = express.Router();

route.get('/get', verifyUser, getSidebars);
route.get('/getbyuser', verifyUser, getSidebarsByUser);
route.post('/create', [verifyUser, validate(createSidebarValidation)], createSidebar);
route.post('/update', [verifyUser, validate(updateSidebarValidation)], updateSidebar);
route.post('/delete', [verifyUser, validate(deleteSidebarValidation)], deleteSidebar);
route.post('/orderupdate', [verifyUser, validate(orderUpdateSidebarValidation)], orderUpdateSidebar);

route.get('/orgget', verifyUser, orggetSidebars);
route.get('/orggetbyuser', verifyUser, orggetSidebarsByUser);
route.post('/orgcreate', [verifyUser, validate(createSidebarValidation)], orgcreateSidebar);
route.post('/orgupdate', [verifyUser, validate(updateSidebarValidation)], orgupdateSidebar);
route.post('/orgdelete', [verifyUser, validate(deleteSidebarValidation)], orgdeleteSidebar);
route.post('/orgorderupdate', [verifyUser, validate(orderUpdateSidebarValidation)], orgorderupdateSidebar);

export default route;
