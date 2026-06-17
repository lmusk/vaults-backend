import express from 'express';
import { AnyObject } from 'mongoose';
import config from '../../config/config';
import authRoute from './auth.route';

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute
  }
];

const devRoutes: AnyObject[] = [];

defaultRoutes.forEach((route: AnyObject) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (config.env === 'development') {
  devRoutes.forEach((route: AnyObject) => {
    router.use(route.path, route.route);
  });
}

export default router;
