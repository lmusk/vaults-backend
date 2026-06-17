import express from 'express';
import {
  createPlayer,
  deletePlayer,
  getPlayers,
  getAllPlayers,
  getAdmins,
  updatePlayer,
  reset
} from '../../controllers/playermanage.controller';

import {
  change_playercredit,
  exportDocument,
  getAllCurrency,
  get_kyc_token,
  get_kyclist,
  update_kycstatus,
  upload_document,
  get_usersKYC,
  validate_kyc,
  update_kyclist
} from '../../controllers/currencymanage.controller';

import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  getPlayers as getPlayersValidation,
  createPlayer as createPlayerValidation,
  updatePlayer as updatePlayerValidation,
  deletePlayer as deletePlayerValidation,
  resetPlayerPass as resetPlayerPassValidation,
  changecreditplayer as changecreditplayerValidation
} from '../../validations/playermanage.validation';
import { imageMulti } from '../../utils/library';
import multer from 'multer';
import { storage, configUploading } from '../../middlewares/upload';

const route = express.Router();

route.post('/get', [verifyUser, validate(getPlayersValidation)], getPlayers);
route.get('/getAll', verifyUser, getAllPlayers);
route.post(
  '/create',
  [verifyUser, validate(createPlayerValidation)],
  createPlayer
);
route.post(
  '/update',
  [verifyUser, validate(updatePlayerValidation)],
  updatePlayer
);
route.post(
  '/delete',
  [verifyUser, validate(deletePlayerValidation)],
  deletePlayer
);
route.post(
  '/ressetpass',
  [verifyUser, validate(resetPlayerPassValidation)],
  reset
);
route.get('/getadmins', verifyUser, getAdmins);
route.post(
  '/change_playercredit',
  [verifyUser, validate(changecreditplayerValidation)],
  change_playercredit
);

route.get('/getCurrencyList', getAllCurrency);
route.post('/get_kyclist', verifyUser, get_kyclist);
route.post('/get_usersKYC', verifyUser, get_usersKYC);
route.post('/update_kycstatus', verifyUser, update_kycstatus);
route.post('/validate_kyc', verifyUser, validate_kyc);
route.post(
  '/uploaddocument',
  verifyUser,
  multer({ storage }).any(),
  imageMulti,
  upload_document
);
route.post(
  '/uploadingData',
  verifyUser,
  configUploading({
    fileConfig: {
      fileURL: '/payouttrx',
      extensions: ['JPG', 'JPEG', 'PNG', 'PDF'],
      fileSize: 50 * 1024 * 1024//100KB
    },
    options: {
      single: true,
      fieldName: 'file',
      isFolderByEmail: true,
      isIgnoreToNext: false
    }
  }),
  update_kyclist
);

route.post('/exportDocument', verifyUser, exportDocument);

route.post('/get_kyc_token', verifyUser, get_kyc_token);

export default route;
