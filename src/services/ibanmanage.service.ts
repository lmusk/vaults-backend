import { Types } from 'mongoose';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';
import {
  CurrencyList,
  BANGroupModel,
  IBANGroup,
  BANMappingModel,
  IBANMapping
} from '../models';

export const getGroupByPaginate = async (params: PagenationProps) => {
  return await BANGroupModel.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getAllIbangroup = async (): Promise<
  { groupname: string; value: string }[]
> => {
  return await BANGroupModel.aggregate([
    {
      $project: {
        groupname: '$name',
        value: '$_id'
      }
    }
  ]);
};

export const getIbanGroup = async (params: PagenationProps) => {
  return await BANGroupModel.paginate(
    {},
    { page: params.page, limit: params.pageSize }
  );
};

export const deleteIbanGroup = async (params: string) => {
  return await BANGroupModel.findByIdAndDelete(params);
};

export const createIbangroup = async (param: IBANGroup) => {
  return await BANGroupModel.create(param);
};

export const getAll = async (): Promise<{ label: string; value: string }[]> => {
  return await CurrencyList.aggregate([
    {
      $project: {
        label: '$currency',
        value: '$_id'
      }
    }
  ]);
};

// iba mapping

export const getMappingByPaginate = async (params: PagenationProps) => {
  const result = await BANMappingModel.paginate(
    {},
    {
      page: params.page,
      limit: params.pageSize,
      sortBy: 'order:asc',
    }
  );
  if (result && result.data) {
    const populatedDocs = await BANMappingModel.populate(result.data, [
      { path: 'playerId' },
      { path: 'groupId' }
    ]);

    result.data = populatedDocs;
  }

  return result;
};

export const getIbanMapping = async (params: PagenationProps) => {
  const result = await BANMappingModel.paginate(
    {},
    {
      page: params.page,
      limit: params.pageSize
    }
  );
  if (result && result.data) {
    const populatedDocs = await BANMappingModel.populate(result.data, [
      { path: 'playerId' },
      { path: 'groupId' }
    ]);

    result.data = populatedDocs;
  }

  return result;
};

export const deleteIbanMapping = async (params: string) => {
  return await BANMappingModel.findByIdAndDelete(params);
};

export const createIbanmapping = async (param: IBANMapping) => {
  return await BANMappingModel.create(param);
};
