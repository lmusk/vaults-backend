import express from 'express';
import {
  get_transferlimits,
  create_transferlimit,
  edit_transferlimit,
  delete_transferlimit
} from '../../controllers/transferlimit.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();

route.get('/get_transferlimits', verifyUser, get_transferlimits);
route.post('/create_transferlimit', verifyUser, create_transferlimit);
route.post('/edit_transferlimit', verifyUser, edit_transferlimit);
route.post('/delete_transferlimit', verifyUser, delete_transferlimit);

export default route;
