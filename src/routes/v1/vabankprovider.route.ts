import express from 'express';
import { verifyUser } from '../../middlewares/auth';
import { create_bankProvider, delete_bankProvider, export_bankProvider, get_bankProvider, get_bankProvider_list, update_bankProvider } from '../../controllers/bankprovider.controller';

const route = express.Router();

route.post('/get_vabankprovider', verifyUser, get_bankProvider);
route.post('/create_vabankprovider', verifyUser, create_bankProvider);
route.post('/update_vabankprovider', verifyUser, update_bankProvider);
route.post('/delete_vabankprovider', verifyUser, delete_bankProvider);
route.post('/export_vabankprovider', verifyUser, export_bankProvider);

route.post('/get_bankProvider_list', verifyUser, get_bankProvider_list);

export default route;
