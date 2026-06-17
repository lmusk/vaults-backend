import express from 'express';
import { verifyUser } from '../../middlewares/auth';
import { payeeUploading } from '../../middlewares/upload';
import { create_payees, get_payees, change_status, delete_payees, edit_payees, upload_file, export_payees, get_all_payees } from '../../controllers/payees.conctroller';
const route = express.Router();

route.post('/get_payees', verifyUser, get_payees);
route.post('/get_all_payees', verifyUser, get_all_payees);
route.post('/create_payees', verifyUser, payeeUploading, create_payees);
route.post('/create_payees_without_file', verifyUser, payeeUploading, create_payees);
route.post('/upload_file', verifyUser, payeeUploading, upload_file);
route.post('/delete_payees', verifyUser, delete_payees);
route.post('/changeStatus', verifyUser, change_status);
route.post('/edit_payees', verifyUser, edit_payees);
route.post('/export_payees', verifyUser, export_payees);

export default route;
