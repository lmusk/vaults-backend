import moment from 'moment';
import { PlayerOTP, IPlayerOTP } from '../models';
import config from '../config/config';

export const saveOtp = (
  otp: number,
  mobilenumber: number,
  messageId: string
): Promise<IPlayerOTP> => {
  const expires = moment().add(
    config.jwt.verifyOtpExpirationMinutes,
    'minutes'
  );
  return PlayerOTP.create({
    otp,
    mobilenumber,
    messageId,
    expires
  });
};

export const checkOtp = async (
  otp: number,
  mobilenumber: string
): Promise<boolean> => {
  const result = await PlayerOTP.find({
    otp,
    mobilenumber,
    blacklisted: false,
    expires: {
      $gt: Date.now()
    }
  });
  return !!result.length;
};

export const blackListOtp = async (mobilenumber: string): Promise<boolean> => {
  const result = await PlayerOTP.updateMany(
    { mobilenumber },
    { blacklisted: true }
  );
  return !!result;
};

export const getOtpByMessageId = (
  messageId: string
): Promise<IPlayerOTP | null> => {
  return PlayerOTP.findOne({ messageId });
};
