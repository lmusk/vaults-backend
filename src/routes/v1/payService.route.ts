import express from 'express';
import {
    getService,
    addService,
    editService,
    delService,
    exportService,
    getAllService,
    changeStatus
} from '../../controllers/payService.controller';
import { verifyUser } from '../../middlewares/auth';
const route = express.Router();

route.post('/get', verifyUser, getService);
route.get('/getAll', verifyUser, getAllService);
route.post('/add', verifyUser, addService);
route.post('/edit', verifyUser, editService);
route.post('/delete', verifyUser, delService);
route.post('/export', verifyUser, exportService);
route.post('/changeStatus', verifyUser, changeStatus);

export default route;
