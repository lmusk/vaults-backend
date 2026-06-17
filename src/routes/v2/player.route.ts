import express from 'express';
import {
  editPlayerProfile,
  payin,
  uploadkyc,
  getkyc
} from '../../controllers/playermanage.controller';
import {
  createWallet,
  getWallet,
  getWalletStatus,
} from '../../controllers/walletmanage.controller';

import { getVAccount } from '../../controllers/vaccountmanage.controller';

import multer from 'multer';
import { storage } from '../../middlewares/upload';
import { verifyPlayer } from '../../middlewares/auth';

import validate from '../../middlewares/validate';
import {
  saveFinmoId as saveFinmoValidation
} from '../../validations/auth.validation';
import { imageMulti } from '../../utils/library';


const route = express.Router();

route.post('/edit_finmo_profile', verifyPlayer, editPlayerProfile);
route.post('/create_wallet', verifyPlayer, createWallet);
route.post('/get_wallet', verifyPlayer, getWallet);
route.post('/get_walletstatus', verifyPlayer, getWalletStatus);
route.post('/payin', verifyPlayer, payin);

route.post('/uploadkyc', verifyPlayer, multer({ storage }).any(), imageMulti, uploadkyc);
route.post('/getkyc', verifyPlayer, getkyc);

route.post('/get_vaccount', verifyPlayer, getVAccount);

export default route;
