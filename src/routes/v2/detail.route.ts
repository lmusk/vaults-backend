import express from 'express';
import {
  get_detail,
  get_fx_rate,
} from '../../controllers/detail.controller';

const route = express.Router();


route.get('/get_currency_roles', get_detail);
route.post('/get_fx_rate', get_fx_rate);

export default route;
