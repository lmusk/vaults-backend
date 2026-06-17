import express from 'express';
import {
  get_feecountry,
  get_allfeecountry,
  create_feecountry,
  delete_feecountry
} from '../../controllers/feesetup.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_feecountrylist', verifyUser, get_feecountry);
route.get('/get_allfeecountry', verifyUser, get_allfeecountry);
route.post('/create_feecountry', verifyUser, create_feecountry);
route.post('/delete_feecountry', verifyUser, delete_feecountry);

export default route;
