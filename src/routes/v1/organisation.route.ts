import express from 'express';
import { verifyUser } from '../../middlewares/auth';

import { storage, configUploading } from '../../middlewares/upload';
import {
  get_profile,
  updateProfile,
  exportDocument,
  get_kyc_token,
  get_kyclist,
  update_kycstatus,
  update_kyc_complete_status,
  upload_document,
  get_usersKYC,
  validate_kyc,
  update_kyclist,
  send_email_to_customer
} from '../../controllers/organisation.controller';

import { imageMulti } from '../../utils/library';
import multer from 'multer';

const route = express.Router();

route.post('/updateProfile', [verifyUser], updateProfile);
route.post('/getProfile', [verifyUser], get_profile);

// organization kyc
route.post('/get_kyclist', verifyUser, get_kyclist);
route.post('/get_usersKYC', verifyUser, get_usersKYC);
route.post('/update_kycstatus', verifyUser, update_kycstatus);
route.post('/update_kyc_complete_status', verifyUser, update_kyc_complete_status);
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

route.post('/send_email_to_customer', verifyUser, send_email_to_customer);

route.post('/exportDocument', verifyUser, exportDocument);

route.post('/get_kyc_token', verifyUser, get_kyc_token);

export default route;
