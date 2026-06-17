import express from 'express';
import { verifyUser } from '../../middlewares/auth';
import { create_org_billing, delete_org_billing, export_org_billing, get_all_org_billing, get_minaccountbalance_from_billing, get_org_billinglist, update_org_billing } from '../../controllers/organizationmanage.controller';

const route = express.Router();

route.post('/get_org_billinglist', verifyUser, get_org_billinglist);
route.post('/create_org_billing', verifyUser, create_org_billing);
route.post('/update_org_billing', verifyUser, update_org_billing);
route.post('/delete_org_billing', verifyUser, delete_org_billing);
route.post('/export_org_billing', verifyUser, export_org_billing);
route.post('/get_minaccountbalance_from_billing', verifyUser, get_minaccountbalance_from_billing);

route.post('/get_all_org_billing', verifyUser, get_all_org_billing);

export default route;
