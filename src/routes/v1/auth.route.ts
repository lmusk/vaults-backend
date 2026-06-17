import express from 'express';
import {
  login,
  register,
  logout,
  getUser,
  get_audit,
  get2FA,
  EnableOtpCode,
  Verify_otp_code,
  forgotpassword,
  checkForgotPasswordToken,
  resetNewPassword
} from '../../controllers/auth.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  checkToken as checkTokenValidation,
  resetPassword as resetPasswordValidation,
  forgotpassword as forgotpasswordValidation,
  login as loginValidation,
  register as registerValidation
} from '../../validations/auth.validation';

const route = express.Router();

route.post('/login', validate(loginValidation), login);
route.post('/forgotpassword', validate(forgotpasswordValidation), forgotpassword);
route.post('/checkToken', validate(checkTokenValidation), checkForgotPasswordToken);
route.post('/resetPassword', validate(resetPasswordValidation), resetNewPassword);
route.post('/register', validate(registerValidation), register);
route.post('/logout', verifyUser, logout);
route.get('/me', verifyUser, getUser);

route.post('/get_audit', verifyUser, get_audit);

route.post('/get_2fa', get2FA);
route.post('/enable_otp_code', EnableOtpCode);
route.post('/verify_otp_code', Verify_otp_code);

export default route;
