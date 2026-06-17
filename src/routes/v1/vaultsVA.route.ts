import express from 'express';

import { verifyUser } from '../../middlewares/auth';

import {
  getVAccount_va,
  getTransaction_va,
  get_vaults_va,
  create_vaults_va,
  update_vaults_va,
  delete_vaults_va,
  export_vaults_va,
  get_all_dashboard_vaccounts_va,
  updateBalance_vaults_va,
  get_vaults_va_all,
  get_mastervaults_va_all,
  get_accountNumber,
  validate_accountNumber,
  export_vaults_va_report,
  get_vaults_va_report
} from '../../controllers/vaultsVA.controller';

const route = express.Router();

route.post('/get_allvaccounts_va', verifyUser, getVAccount_va);
route.post('/get_all_dashboard_vaccounts_va',verifyUser,get_all_dashboard_vaccounts_va);
route.post('/get_transaction_va', verifyUser, getTransaction_va);

route.post('/get_vaults_va', verifyUser, get_vaults_va);
route.post('/get_vaults_va_report', verifyUser, get_vaults_va_report);
route.post('/create_vaults_va', verifyUser, create_vaults_va);
route.post('/update_vaults_va', verifyUser, update_vaults_va);
route.post('/delete_vaults_va', verifyUser, delete_vaults_va);
route.post('/export_vaults_va', verifyUser, export_vaults_va);
route.post('/export_vaults_va_report', verifyUser, export_vaults_va_report);
route.post('/updateBalance_vaults_va', verifyUser, updateBalance_vaults_va);

route.post('/get_vaults_va_all', verifyUser, get_vaults_va_all);

route.post('/get_mastervaults_va_all', verifyUser, get_mastervaults_va_all);
route.post('/get_accountNumber', verifyUser, get_accountNumber);
route.post('/validate_accountNumber', verifyUser, validate_accountNumber);

export default route;
