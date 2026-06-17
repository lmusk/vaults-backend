import express from 'express';

import {
  get_feemapping,
} from '../../controllers/feesetup.controller';

import { verifyPlayer } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_feemapping', verifyPlayer, get_feemapping);

export default route;
