import express from 'express';
import {
  get_monthlyfee,
  get_localfee,
} from '../../controllers/commonfee.controller';
import { verifyPlayer } from '../../middlewares/auth';
const route = express.Router();

route.get('/get_monthlyfee', verifyPlayer, get_monthlyfee);

route.get('/get_localfee', verifyPlayer, get_localfee);

export default route;
