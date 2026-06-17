import express from 'express';
import { getTransition } from '../../controllers/transition.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();
route.post('/transition_get', verifyUser, getTransition);
export default route;
