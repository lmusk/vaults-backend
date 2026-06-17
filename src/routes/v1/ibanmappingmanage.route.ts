import express from 'express';
import {
  get_ibanmapping,
  create_ibanmapping,
  delete_ibanmapping
} from '../../controllers/ibanmanage.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

route.post('/get_ibanmappinglist', verifyUser, get_ibanmapping);
route.post('/delete_ibanmapping', verifyUser, delete_ibanmapping);
route.post('/create_ibanmapping', verifyUser, create_ibanmapping);

export default route;
