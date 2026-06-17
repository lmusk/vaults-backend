import express from 'express';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  getCurrency as getCurrencyValidation,
  createCurrency as createCurrencyValidation,
  orderchangeCurrency as orderchangeCurrencyValidation,
  updateCurrency as updateCurrencyValidation,
  deleteCurrency as deleteCurrencyValidation,
} from '../../validations/currencymanage.validation';
import { create_typeoftrx, delete_typeoftrx, edit_typeoftrx, get_typeoftrx, getAllTypeofTrx, orderchange_typeoftrx } from '../../controllers/typeoftrxmanage.controller';
const route = express.Router();

route.post('/get_typeoftrxs', [verifyUser, validate(getCurrencyValidation)], get_typeoftrx);
route.get('/get_alltypeoftrx', verifyUser, getAllTypeofTrx);
route.post('/create_typeoftrx', [verifyUser, validate(createCurrencyValidation)], create_typeoftrx);
route.post('/orderchange_typeoftrx', [verifyUser, validate(orderchangeCurrencyValidation)], orderchange_typeoftrx);
route.post('/delete_typeoftrx', [verifyUser, validate(deleteCurrencyValidation)], delete_typeoftrx);
route.post('/edit_typeoftrx', [verifyUser, validate(updateCurrencyValidation)], edit_typeoftrx);

export default route;
