import express from 'express';

import { verifyUser } from '../../middlewares/auth';

import {
  getVAccount,
  getTransaction,
  get_vaccount,
  create_vaccount,
  update_vaccount,
  delete_vaccount,
  export_vaccount,
  get_all_dashboard_vaccounts,
  get_home_data
} from '../../controllers/vaccountmanage.controller';

const route = express.Router();

route.post('/get_allvaccounts', verifyUser, getVAccount);
route.post('/get_all_dashboard_vaccounts', verifyUser, get_all_dashboard_vaccounts);
route.post('/get_transaction', verifyUser, getTransaction);

route.post('/get_vaccount', verifyUser, get_vaccount);
route.post('/create_vaccount', verifyUser, create_vaccount);
route.post('/update_vaccount', verifyUser, update_vaccount);
route.post('/delete_vaccount', verifyUser, delete_vaccount);
route.post('/export_vaccount', verifyUser, export_vaccount);

route.post('/get_home_data', verifyUser, get_home_data);

export default route;
