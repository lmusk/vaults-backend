import { Strategy, ExtractJwt, VerifiedCallback } from 'passport-jwt';
import { User } from '../models';
import config from './config';
import { tokenTypes } from './tokens';

type JWT = {
  type: string;
  sub: string;
};

const jwtOptions = {
  secretOrKey: config.jwt.secret,
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken()
};

const jwtVerify = async (
  payload: JWT,
  done: VerifiedCallback
): Promise<void> => {
  try {
    if (payload.type !== tokenTypes.access) {
      throw new Error('Invalid token type');
    }
    const user = await User.findById(payload.sub);
    if (!user) {
      return done(null, false);
    }
    done(null, user);
  } catch (error) {
    done(error, false);
  }
};

export const jwtStrategy = new Strategy(jwtOptions, jwtVerify);
