import express from 'express';
import {
  get_ibangroup,
  get_allibangroup,
  create_ibangroup,
  delete_ibangroup
} from '../../controllers/ibanmanage.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_ibangrouplist', verifyUser, get_ibangroup);
route.get('/get_allibangroup', verifyUser, get_allibangroup);
route.post('/create_ibangroup', verifyUser, create_ibangroup);
route.post('/delete_ibangroup', verifyUser, delete_ibangroup);

export default route;
