import express from 'express';
import config from '../../config/config';
import authRoute from './auth.route';
import playerauthRoute from './playerauth.route';
// import playerkycRoute from './playerkyc.route';
import organisationRoute from './organisation.route';
import permissionRoute from './permission.route';
import permissionPlayerRoute from './permissionPlayer.route';
import usermanageRoute from './usermanage.route';
import sidebarmanageRoute from './sidebarmanage.route';
import playermanageRoute from './playermanage.route';
import MigrateRoute from './migrate.route';
import currencymanageRouter from './currencymanage.route';
import ibangroupmanageRouter from './ibangroupmanage.route';
import ibanmappingmanageRouter from './ibanmappingmanage.route';
import walletmanageRouter from './walletmanage.route';
import feecountryRouter from './feecountrymanage.route';
import feepricingRouter from './feepricingmanage.route';
import feemappingRouter from './feemappingmanage.route';
import commonfeeRouter from './commonfeemanage.route';
import orgProfileRouter from './orgprofilemanage.route';
import accountmanageRouter from './accountmanage.route';
import vaccountmanageRouter from './vaccountmanage.route';
import cmsmanageRouter from './cmsmanage.route';
import customermanageRouter from './customermanage.route';
import BpayInfoRouter from './BpayInfo.route';
import mAggrementRouter from './mss_aggrement.route';
import securityRouter from './security.route';
import payRouter from './payout.route';
import payServiceRoute from './payService.route';
import payouttrxRoute from './payouttrx.route';
import remiDashboardRoute from './remiDashboard.route';
import apiAnalysisRoute from './api_analysis.route'
import KYCRoute from "./kyc.route"
import fireblockapiRoute from "./fireblock.route"
import transitionRoute from "./transition.route"
import vaultsVARoute from "./vaultsVA.route"
import IBAN_associationRoute from "./client_user_IBAN_association.route"
import tranferlimitRoute from "./transferlimitmanage.route"
import orgmanageRoute from "./orgmanage.route"
import vabankproviderRoute from "./vabankprovider.route"
import typeoftrxmanageRouter from "./typeoftrxmanage.route"
import payeesRoute from "./payees.route"
import KYTRoute from "./kyt.route"

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute
  },
  {
    path: '/playerauth',
    route: playerauthRoute
  },
  {
    path: '/permission',
    route: permissionRoute
  },
  {
    path: '/organization',
    route: organisationRoute
  },
  {
    path: '/permissionPlayer',
    route: permissionPlayerRoute
  },
  {
    path: '/usermanage',
    route: usermanageRoute
  },
  {
    path: '/sidebarmanage',
    route: sidebarmanageRoute
  },
  {
    path: '/playermanage',
    route: playermanageRoute
  },
  {
    path: '/migrate',
    route: MigrateRoute
  },
  {
    path: '/currencymanage',
    route: currencymanageRouter
  },
  {
    path: '/typeoftrxmanage',
    route: typeoftrxmanageRouter
  },
  {
    path: '/ibangroup',
    route: ibangroupmanageRouter
  },
  {
    path: '/ibanmapping',
    route: ibanmappingmanageRouter
  },
  {
    path: '/walletmanage',
    route: walletmanageRouter
  },
  {
    path: '/feecountry',
    route: feecountryRouter
  },
  {
    path: '/feepricing',
    route: feepricingRouter
  },
  {
    path: '/feemapping',
    route: feemappingRouter
  },
  {
    path: '/commonfee',
    route: commonfeeRouter
  },
  {
    path: '/profilemanage',
    route: orgProfileRouter
  },
  {
    path: '/accountmanage',
    route: accountmanageRouter
  },
  {
    path: '/vaccountmanage',
    route: vaccountmanageRouter
  },
  {
    path: '/vaults-va',
    route: vaultsVARoute
  },
  {
    path: '/cmsmanage',
    route: cmsmanageRouter
  },
  {
    path: '/customermanage',
    route: customermanageRouter
  },
  {
    path: '/BpayInfo',
    route: BpayInfoRouter
  },
  {
    path: '/mss_aggrement',
    route: mAggrementRouter
  },
  {
    path: '/security',
    route: securityRouter
  },
  {
    path: '/payout',
    route: payRouter
  },
  {
    path: '/pay-service',
    route: payServiceRoute
  },
  {
    path: '/payouttrx',
    route: payouttrxRoute
  },
  {
    path: '/remittance-dashboard',
    route: remiDashboardRoute
  },
  {
    path: '/api-analysis',
    route: apiAnalysisRoute
  },
  {
    path: '/kyc',
    route: KYCRoute
  },
  {
    path: '/kyt',
    route: KYTRoute
  },
  {
    path: '/fireblockapi',
    route: fireblockapiRoute
  },
  {
    path: '/transition',
    route: transitionRoute
  },
  {
    path: '/IBAN-ass',
    route: IBAN_associationRoute
  },
  {
    path: '/transferlimit',
    route: tranferlimitRoute
  },
  {
    path: '/orgmanage',
    route: orgmanageRoute
  },
  {
    path: '/vabankprovider',
    route: vabankproviderRoute
  },
  {
    path: '/payees',
    route: payeesRoute
  },
];

interface RouterList {
  path: string;
  route: any;
}

const devRoutes: RouterList[] = [];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (config.env === 'development') {
  devRoutes.forEach((route: RouterList) => {
    router.use(route.path, route.route);
  });
}

export default router;
