import express from 'express';
import {
  get_feepricing_by_country,
  delete_feepricing,
  update_feepricing,
  create_feepricing
} from '../../controllers/feesetup.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_feepricing', verifyUser, get_feepricing_by_country);
route.post('/create_feepricing', verifyUser, create_feepricing);
route.post('/update_feepricing', verifyUser, update_feepricing);
route.post('/delete_feepricing', verifyUser, delete_feepricing);

export default route;
