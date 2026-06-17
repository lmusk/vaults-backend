import express from 'express';
import {
  create_IBAN_ass,
  delete_IBAN_ass,
  export_IBAN_ass,
  get_IBAN_ass,
  get_IBAN_ass_list,
  update_IBAN_ass
} from '../../controllers/client_user_IBAN_association.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();

route.post('/get-IBAN-ass', verifyUser, get_IBAN_ass);
route.post('/create-IBAN-ass', verifyUser, create_IBAN_ass);
route.post('/update-IBAN-ass', verifyUser, update_IBAN_ass);
route.post('/export-IBAN-ass', verifyUser, export_IBAN_ass);
route.post('/delete-IBAN-ass', verifyUser, delete_IBAN_ass);

route.post('/get_IBAN_ass_list', verifyUser, get_IBAN_ass_list);

export default route;
