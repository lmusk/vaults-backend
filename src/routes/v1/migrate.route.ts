import express from 'express';
import { init } from '../../controllers/migrate.controller';

const route = express.Router();

route.get('/init', init);

export default route;
