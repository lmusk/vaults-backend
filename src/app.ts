import express from 'express';
import { Server } from 'socket.io';
import { createServer } from 'http';
import { LiveRate } from './services/liveRates.service';
import cors from 'cors';
// import helmet from 'helmet';
import compression from 'compression';
import useragent from 'express-useragent';
// import mongoSanitize from 'express-mongo-sanitize';
import {
  successHandler,
  errorHandler as morganErrorHandler
} from './config/morgan';
import bodyparser from "body-parser"

// import { authLimiter } from './middlewares/rateLimiter';
import { errorConverter, errorHandler } from './middlewares/error';
import routes1 from "./routes/v1"
import vaultsRoute from "./routes/vaults_api"

import { DIR } from './conf';

const sv = express()
const app = createServer(sv);

const io = new Server(app, { cors: { origin: '*' } });


sv.use(successHandler);
sv.use(morganErrorHandler);
sv.set("socketio", io)
// sv.use(helmet());

sv.use(bodyparser.json({ limit: "15360mb", type: 'application/json' }));
sv.use(bodyparser.urlencoded({ extended: true }));

// sv.use(mongoSanitize());
sv.use(useragent.express());

// gzip compression
sv.use(compression());

// enable cors
sv.use(cors());
sv.options('*', cors());
sv.use(express.static(`${DIR}/upload`));
sv.use(express.static(`${DIR}/uploadcsv`));
sv.use(express.static(`${DIR}/upload_payee`));
sv.use(express.static(`${DIR}/upload_help`));
sv.use(express.static(`${DIR}/upload_vaults`));


// limit repeated failed requests to auth endpoints
// if (config.env === 'production') {
//   sv.use('/v1/auth', authLimiter);
// }

// v1 api routes
sv.use('/api/v1', routes1);
sv.use('/api/trx', vaultsRoute);
// v2 api routes

// sv.get('*', (req, res) => {
//   res.send("This is socket server")
// });

// send back a 404 error for any unknown api request
// sv.use((req: Request, res: Response, next: NextFunction) => {
//   next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
// });

// convert error to ApiError, if needed
sv.use(errorConverter);

// handle error
sv.use(errorHandler);
// Update Server Status



LiveRate(io);

export { app, io };
