import express from 'express';
import {
  create_currency,
  delete_currency,
  edit_currency,
  get_currencys,
  getAllCurrency,
  orderchange_currency
} from '../../controllers/currencymanage.controller';
import { verifyUser } from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import {
  getCurrency as getCurrencyValidation,
  createCurrency as createCurrencyValidation,
  orderchangeCurrency as orderchangeCurrencyValidation,
  updateCurrency as updateCurrencyValidation,
  deleteCurrency as deleteCurrencyValidation,
} from '../../validations/currencymanage.validation';
const route = express.Router();

route.post('/get_currencys', [verifyUser, validate(getCurrencyValidation)], get_currencys);
route.get('/get_allcurrency', verifyUser, getAllCurrency);
route.post('/create_currency', [verifyUser, validate(createCurrencyValidation)], create_currency);
route.post('/orderchange_currency', [verifyUser, validate(orderchangeCurrencyValidation)], orderchange_currency);
route.post('/delete_currency', [verifyUser, validate(deleteCurrencyValidation)], delete_currency);
route.post('/edit_currency', [verifyUser, validate(updateCurrencyValidation)], edit_currency);

export default route;
