import express from 'express';
import {
    uploadDoc,
    getMss_agreement,
    exportMSS_aggrement,
    changeMssStatus_agreement,
    checkMssStatus_agreement,
} from '../../controllers/mss_aggrement.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import { getMss_aggrement } from '../../validations/mss_aggrement.validation';
import { storage } from '../../middlewares/upload';
import multer from 'multer';
const route = express.Router();

route.post('/get', verifyUser, validate(getMss_aggrement), getMss_agreement);
route.post('/change_status', verifyUser, validate(getMss_aggrement), changeMssStatus_agreement);
route.post('/check_status', verifyUser, validate(getMss_aggrement), checkMssStatus_agreement);
route.post('/upload_doc', verifyUser, multer({ storage }).single("docFile"), uploadDoc);
route.post('/export', verifyUser, exportMSS_aggrement);

export default route;