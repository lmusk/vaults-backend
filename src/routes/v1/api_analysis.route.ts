import express from 'express';
import {
  getAPI_analysis,
  logAPI_analysis,
  exportAPI_analysis
} from '../../controllers/apiAnalysis.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();

route.post('/get', verifyUser, getAPI_analysis);
route.post('/log', verifyUser, logAPI_analysis);
route.post('/export', verifyUser, exportAPI_analysis);

export default route;
