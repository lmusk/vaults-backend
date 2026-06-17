import express from 'express';
import { verifyUser } from '../../middlewares/auth';
import { kyc_callback } from '../../controllers/kycmanage.controller';
import { test_get_relations, testcreatevaultsaccount, testGetAuth,  } from '../../controllers/fireblock.controller';
const route = express.Router();

route.post('/createvaultsaccount', testcreatevaultsaccount);
route.get('/testEasyLinkAuth', testGetAuth);
route.get('/test_relations', test_get_relations);

export default route;
