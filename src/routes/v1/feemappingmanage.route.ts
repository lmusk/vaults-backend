import express from 'express';

import {
  get_feemapping,
  create_feemapping,
  update_feemapping,
  delete_feemapping
} from '../../controllers/feesetup.controller';

import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_feemapping', verifyUser, get_feemapping);
route.post('/create_feemapping', verifyUser, create_feemapping);
route.post('/update_feemapping', verifyUser, update_feemapping);
route.post('/delete_feemapping', verifyUser, delete_feemapping);

export default route;
