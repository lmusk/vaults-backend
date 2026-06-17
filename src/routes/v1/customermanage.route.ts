import express from 'express';
import {
  get_customer,
  delete_customer,
  update_customer,
  create_customer,
} from '../../controllers/customermanage.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_customer', verifyUser, get_customer);
route.post('/create_customer', verifyUser, create_customer);
route.post('/update_customer', verifyUser, update_customer);
route.post('/delete_customer', verifyUser, delete_customer);


export default route;
