import express from 'express';
// import {
//   get_orgUsers,
//   create_orgUser,
//   update_orgUser,
//   delete_orgUser
// } from '../../controllers/organizationmanage.controller';
import { verifyPlayer } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
const route = express.Router();

// route.post('/get_list', verifyPlayer, get_orgUsers);
// route.post('/create', verifyPlayer, create_orgUser);
// route.post('/update', verifyPlayer, update_orgUser);
// route.post('/delete', verifyPlayer, delete_orgUser);


export default route;
