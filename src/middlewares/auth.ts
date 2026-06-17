import httpStatus from 'http-status';
import { tokenTypes } from '../config/tokens';
import { verifyToken as userVerifyToken } from '../services/token.service';
import { verifyToken as playerVerifyToken } from '../services/playertoken.service';
import { validateVaultsToken } from '../services/vaults_api_token.service';

import { NextFunction, Request, Response } from '../types';
import { getUserPlatform, sendError } from '../utils';
import { getAccessIpAddress, isExpiredPassword } from '../utils/library';

export const verifyUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.headers.authorization as string;
  const session:any = await userVerifyToken(token, tokenTypes.access);
  if (session && !session.user.isDelete) {
    req.user = {...session.user, isExpiredPassword : isExpiredPassword(session.user as any), isOrg:session.isOrg};
    if (req.url.includes('get') || req.baseUrl.includes('auth')) {
      next();
      return;
    } else {
      // save action in audit
      let eventType = '';
      if (req.url.includes('update') || req.url.includes('edit')) {
        eventType = 'UPDATE';
      } else if (req.url.includes('delete')) {
        eventType = 'DELETE';
      } else {
        eventType = 'WRITE';
      }

      const frontendurl = req.headers['x-frontend-url'];
      const frontendip = getAccessIpAddress(req);

      // let auditData_: any = global.auditData;
      const platform: any = getUserPlatform(req.headers['user-agent']);
      (global as any).auditData = {
        description: Array.isArray(frontendurl) ? frontendurl[0] : frontendurl,
        userId: req.user._id,
        loginIP: frontendip,
        platform: `${platform.os.short_name} ${platform.os.version} ${platform.os.platform}, ${platform.client.family}^${platform.client.version}`,
        device: `Type: ${platform.device.type}, Model: ${platform.device.model}`,
        eventType: '',
        changedFrom: '',
        changedTo: '',
        isOrg: session.isOrg
      };
      next();
    }
  } else {
    sendError({ res, code: httpStatus.UNAUTHORIZED, message: 'Invalid token' });
    return;
  }
};

export const verifyPlayer = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.headers.authorization as string;
  const session = await playerVerifyToken(token, tokenTypes.access);
  if (session) {
    // req.user = session.user;
    next();
  } else {
    sendError({ res, code: httpStatus.UNAUTHORIZED, message: 'Invalid token' });
    return;
  }
};

export const verifyVaultsAuthentication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const token = req.headers.authorization as string;
  const access_token = token.split('Bearer ')[1];

  const session = await validateVaultsToken(access_token);
  if (session.valid) {
    // req.user = session.user;
    next();
  } else {
    sendError({ res, code: httpStatus.UNAUTHORIZED, message: session.error });
    return;
  }
};
