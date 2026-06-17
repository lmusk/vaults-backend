/*************************************************************************************
    this router is for the vaults-brand's global transfer api using easylink
    main api route is 
    Basic_uri/api/trx/
*************************************************************************************/

import express from 'express'
import { verifyVaultsAuthentication } from '../../middlewares/auth'
import { get_easylink_banks, get_easylink_countries, get_easylink_currency_country, get_easylink_purposes, get_easylink_relations, get_easylink_sources } from '../../controllers/payouttrx_easylink_api.controller'
import { confirm_vault_transaction, create_vault_transaction, generateAccessToken, upload_vaults_file } from '../../controllers/vaults_api.controller'

import { imageMulti } from '../../utils/library';
import multer from 'multer';
import { vaultsUploading } from '../../middlewares/upload';

const route = express.Router()

route.post('/get_token', generateAccessToken)
route.post('/get_relations', verifyVaultsAuthentication, get_easylink_relations )
route.post('/get_purposes', verifyVaultsAuthentication, get_easylink_purposes )
route.post('/get_sources', verifyVaultsAuthentication, get_easylink_sources )
route.post('/get_banks', verifyVaultsAuthentication, get_easylink_banks )
route.post('/get_currency_country_list', verifyVaultsAuthentication, get_easylink_currency_country )
route.post('/get_countries', verifyVaultsAuthentication, get_easylink_countries )

route.post('/upload', verifyVaultsAuthentication, vaultsUploading, upload_vaults_file )

route.post('/create', verifyVaultsAuthentication, create_vault_transaction )
route.post('/confirm', verifyVaultsAuthentication, confirm_vault_transaction )

export default route