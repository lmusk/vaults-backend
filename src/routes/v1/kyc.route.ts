import express from 'express';
import { verifyUser } from '../../middlewares/auth';
import { kyc_callback } from '../../controllers/kycmanage.controller';
const route = express.Router();

route.post('/sumsubcallback', kyc_callback);

export default route;
