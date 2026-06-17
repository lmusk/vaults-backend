import express from 'express';
import {
  get_monthlyfee,
  create_monthlyfee,
  update_monthlyfee,
  delete_monthlyfee,
  get_localfee,
  create_localfee,
  update_localfee,
  delete_localfee
} from '../../controllers/commonfee.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.get('/get_monthlyfee', verifyUser, get_monthlyfee);
route.post('/create_monthlyfee', verifyUser, create_monthlyfee);
route.post('/update_monthlyfee', verifyUser, update_monthlyfee);
route.post('/delete_monthlyfee', verifyUser, delete_monthlyfee);

route.get('/get_localfee', verifyUser, get_localfee);
route.post('/create_localfee', verifyUser, create_localfee);
route.post('/update_localfee', verifyUser, update_localfee);
route.post('/delete_localfee', verifyUser, delete_localfee);

export default route;
