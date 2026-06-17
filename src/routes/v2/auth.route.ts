import express from 'express';
import {
  login,
  register,
  // logout,
  getUser,
  // changePassword,
  get2FA,
  EnableOtpCode,
  Verify_otp_code,
} from '../../controllers/playerauth.controller';
import { verifyPlayer } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  login as loginValidation,
  registerPlayer as registerValidation,
  saveFinmoId as saveFinmoValidation
} from '../../validations/auth.validation';

const route = express.Router();

route.post('/login', validate(loginValidation), login);
route.post('/register', validate(registerValidation), register);
// route.post('/change_password', changePassword);
route.post('/get_2fa', get2FA);
route.post('/enable_otp_code', EnableOtpCode);
route.post('/verify_otp_code', Verify_otp_code);
// route.post('/logout', verifyUser, logout);
route.get('/me', verifyPlayer, getUser);

export default route;
