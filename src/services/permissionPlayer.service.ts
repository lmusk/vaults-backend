import { Types } from 'mongoose';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';
import { PermissionPlayer, IUser, IPermissionPlayer } from '../models';

export const getByPaginate = (
  params: PagenationProps
): Promise<Pagination<IPermissionPlayer>> => {
  return PermissionPlayer.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getAll = async (
  user: Partial<IUser>
): Promise<{ label: string; value: string }[]> => {
  return await PermissionPlayer.aggregate([
    {
      $project: {
        label: '$title',
        value: '$_id'
      }
    }
  ]);
};

export const create = async (
  params: Partial<IPermissionPlayer>
): Promise<IPermissionPlayer> => {
  
  return await PermissionPlayer.create(params);
};

export const updateOne = (
  params: Partial<IPermissionPlayer>
): Promise<IPermissionPlayer> => {
  return PermissionPlayer.findByIdAndUpdate(params._id, {
    title: params.title,
  });
};

export const deleteOne = (params: Partial<IPermissionPlayer>): Promise<any> => {
  return PermissionPlayer.findByIdAndDelete(params._id);
};
