import express from 'express';
import {
  createWallet,
} from '../../controllers/walletmanage.controller';
import {
  getWallet,
  getAllWallet,
  getWalletStatus,
  getAllCheckouts,
  getAllCheckoutByPagination,
  getCheckoutBySearch,
  refreshTransaction
} from '../../controllers/walletmanage.controller';
import { verifyUser } from '../../middlewares/auth';

import validate from '../../middlewares/validate';
import {
  get_allCheckout as get_allCheckoutValidation,
} from '../../validations/walletmanage.validation';
import { getVAccount, getTransaction } from '../../controllers/vaccountmanage.controller';

const route = express.Router();

route.post('/create_wallet', verifyUser, createWallet);
route.post('/get_wallet', verifyUser, getWallet);
route.post('/get_walletstatus', verifyUser, getWalletStatus);
route.post('/get_allWallet', verifyUser, getAllWallet);

route.post('/get_allCheckout', verifyUser, validate(get_allCheckoutValidation), getAllCheckouts);
route.post('/get_allCheckoutByPagination', verifyUser, getAllCheckoutByPagination);
route.post('/get_checkoutBySearch', verifyUser, getCheckoutBySearch);
route.post('/refresh_transaction', verifyUser, refreshTransaction);

route.post('/get_vaccount', verifyUser, getVAccount);
route.post('/get_transaction', verifyUser, getTransaction);

export default route;
