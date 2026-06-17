import express from 'express';
import { callback_payment, check_payment, process_payment } from '../../controllers/paymentbilling.controller';
import { verifyPlayer } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  process as processValidation,
} from '../../validations/paymentbilling.validation';


const route = express.Router();
// ** Project Create Part

route.post('/process_payment', verifyPlayer,validate(processValidation), process_payment);
route.post('/check_payment', verifyPlayer, check_payment);
route.post('/callback', verifyPlayer, callback_payment);

export default route;
