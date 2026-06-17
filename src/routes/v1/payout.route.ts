import express from 'express';
import {
  omniwarecallback,
  icepecallback,
  easylinkcallback,
  testfundtransfer,
  testfundtransferstatus,
  testfundtransferwhitelisting,
  testfundtransferwhitelistingteam,
  testgetbalance,
  testgetstatement,

  getRemittance,
  addRemittance,
  exportRemittance,
} from '../../controllers/payoutcontroller';
import { verifyUser } from '../../middlewares/auth';

const route = express.Router();

route.post('/callback/INR/omniware', omniwarecallback);
route.post('/callback/icepe', icepecallback);
route.post('/callback/easylink', easylinkcallback);

route.post('/test/testfundtransfer', testfundtransfer);
route.post('/test/testfundtransferstatus', testfundtransferstatus);

route.post('/test/testgetbalance', testgetbalance);

route.post('/test/fundtransferwhitelisting', testfundtransferwhitelisting);

route.post(
  '/test/fundtransferwhitelistingteam',
  testfundtransferwhitelistingteam
);



route.post("/remittance/get", verifyUser, getRemittance);
route.post("/remittance/add", verifyUser, addRemittance);
route.post("/remittance/export", verifyUser, exportRemittance);

route.post('/test/testgetstatement', testgetstatement);
export default route;
