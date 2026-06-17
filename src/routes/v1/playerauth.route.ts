import express from 'express';
import multer from 'multer';
import {
  login,
  register,
  logout,
  getUser,
  sendOtp,
  verifyOtp,
  updateProfile,
  checkAuth,
  forgotPassword,
  verifyOtpForgotPassword,
  resetPassword
} from '../../controllers/playerauth.controller';
import validate from '../../middlewares/validate';
import { storage } from '../../middlewares/upload';
import { verifyPlayer } from '../../middlewares/auth';
import {
  login as loginValidation,
  register as registerValidation,
  sendOtp as sendOtpValidation,
  forgotPassword as forgotPasswordValidation,
  verifyOtp as verifyOtpValidation,
  resetPassword as resetPasswordValidation,
  verifyOtpForgotPassword as verifyOtpForgotPasswordValidation
} from '../../validations/playerauth.validation';

const route = express.Router();

route.post('/login', validate(loginValidation), login);
route.post('/register', validate(registerValidation), register);
route.post(
  '/forgotpassword',
  validate(forgotPasswordValidation),
  forgotPassword
);
route.post('/sendotp', validate(sendOtpValidation), sendOtp);
route.post('/resetpassword', validate(resetPasswordValidation), resetPassword);
route.post(
  '/verifyotpf',
  validate(verifyOtpForgotPasswordValidation),
  verifyOtpForgotPassword
);
route.post(
  '/verifyotp',
  verifyPlayer,
  validate(verifyOtpValidation),
  verifyOtp
);
route.post('/logout', verifyPlayer, logout);

route.put('/profile', verifyPlayer, multer({ storage }).any(), updateProfile);
route.get('/me', verifyPlayer, getUser);
route.get('/check', checkAuth);

export default route;
