import express from 'express';
import config from '../../config/config';
import authRoute from './auth.route';
import paymentbillingRouter from './paymentbilling.route';
import permissionPlayerRouter from './permissionPlayer.route';
import playerRouter from './player.route';
import detailRouter from './detail.route';
import feemappingRouter from './feemappingmanage.route';
import commonfeeRouter from './commonfeemanage.route';
// import orgGroupRouter from '../v2/orgGroupmanage.route';
import orgUserRouter from '../v2/orgUsermanage.route';

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute
  },
  {
    path: '/paymentbilling',
    route: paymentbillingRouter
  },
  {
    path: '/permissionPlayer',
    route: permissionPlayerRouter
  },
  {
    path: '/player',
    route: playerRouter
  },
  {
    path: '/detail',
    route: detailRouter
  },
  {
    path: '/feemapping',
    route: feemappingRouter
  },
  {
    path: '/commonfee',
    route: commonfeeRouter
  },
  // {
  //   path: '/orgGroup',
  //   route: orgGroupRouter
  // },
  {
    path: '/orgUser',
    route: orgUserRouter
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
