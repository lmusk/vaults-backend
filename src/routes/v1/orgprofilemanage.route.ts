import express from 'express';
import {
  get_price,
  delete_price,
  update_price,
  create_price,
  exportPrice
} from '../../controllers/orgprofilemanage.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();

route.post('/getPrice', verifyUser, get_price);
route.post('/createPrice', verifyUser, create_price);
route.post('/updatePrice', verifyUser, update_price);
route.post('/deletePrice', verifyUser, delete_price);
route.post('/exportPrice', verifyUser, exportPrice);

export default route;
