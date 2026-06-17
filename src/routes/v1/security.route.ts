import express from 'express';
import {
    edit_blacklist,
    edit_whitelist,
    get_blacklist,
    getWhitelist,
    export_whitelist
} from '../../controllers/security.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
    getSecurity as getSecurityValidation,
    editSecurity as editSecurityValidation,
} from '../../validations/security.validation';
const route = express.Router();

route.post('/get_whitelist', verifyUser, validate(getSecurityValidation), getWhitelist);
route.post('/edit_whitelist', verifyUser, validate(editSecurityValidation), edit_whitelist);
route.post('/export_whitelist', verifyUser, validate(editSecurityValidation), export_whitelist);

route.post('/get_blacklist', verifyUser, validate(getSecurityValidation), get_blacklist);
route.post('/edit_blacklist', verifyUser, validate(editSecurityValidation), edit_blacklist);

export default route;
