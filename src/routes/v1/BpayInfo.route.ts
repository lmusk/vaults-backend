import express from 'express';
import {
  createInfo,
  exportBpayInfo,
  getBpayInfo,
} from '../../controllers/BpayInfo.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  getBpayinfo as getBpayinfoValidation,
  createBpayinfo as createBpayinfoValidation,
  exportBpayinfo as exportBpayinfoValidation,
} from '../../validations/bspayinfor.validation';
const route = express.Router();

route.post('/get', verifyUser, validate(getBpayinfoValidation), getBpayInfo);
route.post(
  '/create',
  verifyUser, validate(createBpayinfoValidation),
  createInfo
);
route.post('/export', verifyUser, validate(exportBpayinfoValidation), exportBpayInfo);

export default route;
