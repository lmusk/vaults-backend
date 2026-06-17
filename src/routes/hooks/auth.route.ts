import express from 'express';
import { callbackOtp } from '../../controllers/playerauth.controller';

const route = express.Router();

route.post('/otpsuccess', callbackOtp);

export default route;
