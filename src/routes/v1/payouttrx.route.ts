import express from 'express';
import {
  getService,
  addService,
  editService,
  delService,
  exportService,
  merchantService,
  importService,
  exportDownloadtemplate,
  checkStatus,
  getPSPnames,
  checkBalance,
  checkBalance_icep,
  getPSPnamesDigit9
} from '../../controllers/payouttrx.controller';

//digit9
import {
  getDigit9Code,
  getServiceDigit9,
  addServiceDigit9,
  editServiceDigit9,
  delServiceDigit9,
  exportdownloadtemplateDigit9,
  exportServiceDigit9,
  checkStatusDigit9,
  checkCreditDigit9
} from '../../controllers/payouttrxDigit9.controller';

//Remitpro
import { verifyUser } from '../../middlewares/auth';
import {
  getRemitPro_idTypes,
  getRemitPro_countries,
  getRemitPro_provinces,
  getRemitPro_cities,
  getRemitPro_surburbs,
  getRemitPro_areas,
  getRemitPro_banks,
  getRemitPro_sourceOfFunds,
  getRemitPro_purposeOfFunds
} from '../../controllers/payouttrx_remitPro_api.controller';
import {
  addtRemitPro_senders,
  getRemitPro_pspNames,
  getRemitPro_senders,
  getRemitPro_recipients,
  addtRemitPro_recipients,
  addtRemitPro,
  getRemitPros,
  getRemitPro_allsenders,
  getRemitPro_allrecipients,
  checkStatus_remitpro
} from '../../controllers/payouttrx_remitPro.controller';

//Connecx
import {
  getConnecx_pspNames,
  getConnecx,
  addConnecx,
  checkStatus_connecx,
  checkCredit_connecx,
  getConnecx_bankTypes,
  getConnecx_channelSpecs
} from '../../controllers/payouttrx_connecx.controller';

//easylink
import {
  getPSPnamesEasylink,
  getServiceEasylink,
  addServiceEasylink,
  checkStatus_easylink,
  // editServiceEasylink,
  // exportdownloadtemplateEasylink,
  // exportServiceEasylink,
  // checkCreditEasylink
} from '../../controllers/payouttrx_easylink.controller';
import {
  get_easylink_currency_country,
  get_easylink_purposes,
  get_easylink_relations,
  get_easylink_sources,
  get_easylink_countries,
  get_easylink_banks,
} from '../../controllers/payouttrx_easylink_api.controller';
import { imageMulti } from '../../utils/library';
import multer from 'multer';
import { storage } from '../../middlewares/upload';

const route = express.Router();

route.post('/get', verifyUser, getService);
route.post('/add', verifyUser, addService);
route.post('/edit', verifyUser, editService);
route.post('/delete', verifyUser, delService);
route.post('/export', verifyUser, exportService);
route.post('/merchant', verifyUser, merchantService);
route.post('/import', verifyUser, importService);
route.post('/exportdownloadtemplate', verifyUser, exportDownloadtemplate);
route.post('/check-balance', checkBalance);
route.get('/check-balance-icep', checkBalance_icep);
route.post('/check-status', checkStatus);
route.post('/getPSPnames', verifyUser, getPSPnames);

//Digit9
route.post('/getPSPnamesDigit9', verifyUser, getPSPnamesDigit9);
route.get('/getDigit9Code', verifyUser, getDigit9Code);
route.post('/getDigit9', verifyUser, getServiceDigit9);
route.post('/addDigit9', verifyUser, addServiceDigit9);
route.post('/editDigit9', verifyUser, editServiceDigit9);
route.post('/deleteDigit9', verifyUser, delServiceDigit9);
route.post(
  '/exportdownloadtemplateDigit9',
  verifyUser,
  exportdownloadtemplateDigit9
);
route.post('/exportDigit9', verifyUser, exportServiceDigit9);
route.post('/check-status-digit9', checkStatusDigit9);
route.get('/check-credit-digit9', checkCreditDigit9);

//remit
route.get('/getRemitPro_pspNames', getRemitPro_pspNames);
route.get('/getRemitPro_idTypes', getRemitPro_idTypes);
route.get('/getRemitPro_countries', getRemitPro_countries);
route.post('/getRemitPro_provinces', getRemitPro_provinces);
route.post('/getRemitPro_cities', getRemitPro_cities);
route.post('/getRemitPro_suburbs', getRemitPro_surburbs);
route.post('/getRemitPro_areas', getRemitPro_areas);
route.get('/getRemitPro_banks', getRemitPro_banks);
route.get('/getRemitPro_sourceOfFunds', getRemitPro_sourceOfFunds);
route.get('/getRemitPro_purposeOfFunds', getRemitPro_purposeOfFunds);

route.post('/getRemitPro_senders', verifyUser, getRemitPro_senders);
route.post('/addRemitPro_senders', verifyUser, addtRemitPro_senders);

route.post('/getRemitPro_recipients', verifyUser, getRemitPro_recipients);
route.post('/addRemitPro_recipients', verifyUser, addtRemitPro_recipients);
route.post('/addRemitPros', verifyUser, addtRemitPro);
route.post('/check-status-remitpro', verifyUser, checkStatus_remitpro);

route.get('/getRemitPro_allsenders', verifyUser, getRemitPro_allsenders);
route.get('/getRemitPro_allrecipients', verifyUser, getRemitPro_allrecipients);
route.post('/getRemitPros', verifyUser, getRemitPros);

//connecx
route.get('/getConnecx_pspNames', getConnecx_pspNames);
route.get('/getConnecx_bankTypes', getConnecx_bankTypes);
route.get('/getConnecx_channelSpecs', getConnecx_channelSpecs);

route.post('/addConnecx', verifyUser, addConnecx);
route.post('/check-status-connecx', verifyUser, checkStatus_connecx);
route.get('/check-credit-connecx', checkCredit_connecx);
route.post('/getConnecx', verifyUser, getConnecx);

//Easylink
route.get('/get_easylink_currency_country', verifyUser, get_easylink_currency_country);

route.post('/getPSPnamesEasylink', verifyUser, getPSPnamesEasylink);
route.post('/getEasylink', verifyUser, getServiceEasylink);

route.get('/get_easylinke_currency_country', verifyUser, get_easylink_currency_country)
route.get('/get_easylink_relations', verifyUser, get_easylink_relations)
route.get('/get_easylink_countries', verifyUser, get_easylink_countries)
route.post('/get_easylink_sources', verifyUser, get_easylink_sources)
route.post('/get_easylink_purposes', verifyUser, get_easylink_purposes)
route.post('/get_easylink_banks', verifyUser, get_easylink_banks)

route.post('/add-easylink', verifyUser, multer({ storage }).any(), imageMulti, addServiceEasylink)
route.post('/check-status-easylink', verifyUser, checkStatus_easylink);

export default route;
