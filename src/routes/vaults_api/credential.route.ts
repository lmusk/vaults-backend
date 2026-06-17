import express from 'express'
import { verifyUser } from '../../middlewares/auth';
import { createVaultKey, getVaultsKeys } from '../../controllers/vaults_api.controller';
const route = express.Router();

route.get('/get', verifyUser, getVaultsKeys);
route.post('/create', verifyUser, createVaultKey);

export default route