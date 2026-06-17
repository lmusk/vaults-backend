import express from 'express';
import { verifyUser } from '../../middlewares/auth';
// import { get_flagged_transaction_list } from '../../controllers/kyt.controller';
const route = express.Router();

// route.post('/getFlaggedTransaction', verifyUser, get_flagged_transaction_list);

export default route;
