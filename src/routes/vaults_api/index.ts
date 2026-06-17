import express from 'express';
import config from '../../config/config';
import easylinkRoute from './easylink.route';
import credentialRoute from './credential.route';

const router = express.Router();

const defaultRoutes = [
  {
    path: '/',
    route: easylinkRoute
  },
  {
    path: '/credential',
    route: credentialRoute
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
