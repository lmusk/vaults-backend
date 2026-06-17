import bcrypt from 'bcryptjs';
import httpStatus from 'http-status';
import { Player, IPlayer, IPermissionPlayer, PermissionPlayer } from '../models';
import { PagenationProps, Pagination } from '../types';
import { Types } from 'mongoose';
import { sendError } from '../utils';
import { Response } from 'express';
import apicalls from '../utils/apicalls';


export const getByPaginate = (
  params: PagenationProps
): Promise<Pagination<IPlayer>> => {
  return Player.paginate(
    { isDelete: false },
    {
      page: params.page,
      limit: params.pageSize,
      sortBy: 'order:asc',
      populate: 'permissionplayerid,currencyid'
    }
  );
};

export const getAll = async (): Promise<{ username: string; value: string }[]> => {
  return await Player.aggregate([
    {
      $project: {
        username: '$username',
        value: '$_id'
      }
    }
  ]);
};

export const getByEmail = (email: string): Promise<IPlayer | null> => {
  return Player.findOne({
    $or: [
      {
        username: {
          $regex: new RegExp('^' + email.toLowerCase(), 'i')
        }
      },
      {
        email: {
          $regex: new RegExp('^' + email.toLowerCase(), 'i')
        }
      }
    ]
  }).populate(['currencyid', 'permissionplayerid']);
};

export const getByMobile = (mobilenumber: string): Promise<IPlayer> => {
  return Player.findOne({ mobilenumber });
};

export const getPermissionById = (_id: string): Promise<IPermissionPlayer> => {
  return PermissionPlayer.findOne({ _id });
};

export const create = async (
  player: IPlayer,
  res: Response
): Promise<IPlayer | false> => {
  if (await Player.isEmailTaken(player.email)) {
    sendError({
      res,
      message: 'Email already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  } else if (await Player.isUsernameTaken(player.username)) {
    sendError({
      res,
      message: 'username already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  // else if (await Player.isMobilenumberTaken(player.mobilenumber)) {
  //   throw new ApiError(httpStatus.BAD_REQUEST, "mobilenumber already taken");
  // }
  return await Player.create(player);
};

export const deleteOne = (userId: Types.ObjectId): Promise<IPlayer> => {
  const newusername = `deleted:${Date.now()}user`;
  const newemail = `deleted:${Date.now()}@gmail`;
  const mobilenumber = `deleted:${Date.now()}mobile`;
  const status = `block`;
  const uprow = {
    isDelete: true,
    username: newusername,
    email: newemail,
    mobilenumber,
    status
  };
  return Player.findByIdAndUpdate(userId, uprow);
};

export const updateOne = (player: Partial<IPlayer>): Promise<IPlayer> => {
  return Player.findByIdAndUpdate(player._id, player, { new: true });
};

export const resetPass = async (player: Partial<IPlayer>): Promise<IPlayer> => {
  if (!player.password) return;
  const hash = await bcrypt.hash(player.password, 8);
  return await Player.findByIdAndUpdate(player._id, { password: hash });
};
