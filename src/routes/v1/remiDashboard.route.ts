import express from 'express';
import {
    getTotalData,
} from '../../controllers/remiDashboard.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();

route.post('/get', verifyUser, getTotalData);

export default route;
