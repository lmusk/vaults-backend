import { Types } from 'mongoose';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';
import {
  CurrencyList,
  FeeCountryModel,
  IFeeCountry,
  BANMappingModel,
  IBANMapping,
  IFeePricing,
  FeePricingModel,
  IFeeMapping,
  FeeMappingModel
} from '../models';

export const getGroupByPaginate = async (params: PagenationProps) => {
  return await FeeCountryModel.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getAllFeecountry = async (): Promise<
  { groupname: string; value: string }[]
> => {
  return await FeeCountryModel.aggregate([
    {
      $project: {
        countryname: '$name',
        value: '$_id'
      }
    }
  ]);
};

export const getFeecountry = async (params: PagenationProps) => {
  return await FeeCountryModel.paginate(
    {},
    { page: params.page, limit: params.pageSize }
  );
};

export const deleteFeecountry = async (params: string) => {
  return await FeeCountryModel.findByIdAndDelete(params);
};

export const createFeecountry = async (param: IFeeCountry) => {
  return await FeeCountryModel.create(param);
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

// fee pricing services

export const getFeepricingByCountry = (
  countryId: string
): Promise<IFeePricing[]> => {
  return FeePricingModel.find({ countryId });
};

export const createFeepricing = async (param: IFeePricing) => {
  return await FeePricingModel.create(param);
};

export const updateFeepricing = (
  param: Partial<IFeePricing>
): Promise<IFeePricing> => {
  return FeePricingModel.findByIdAndUpdate(param._id, param, { new: true });
};

export const deleteFeepricing = async (id: string) => {
  return await FeePricingModel.findByIdAndDelete(id);
};

// fee mapping services

export const getFeemappingForPlayer = (params: any): Promise<IFeeMapping[]> => {
  return FeeMappingModel.find({
    playerId: params.playerId,
  }).populate({
    path: 'pricingId',
    options : { sort : { countryId : -1 } },
    populate: { path: "countryId" },
  })
};

export const getFeemapping = (params: any): Promise<IFeeMapping[]> => {
  return FeeMappingModel.find({
    playerId: params.playerId,
    // 'pricingId.countryId': params.countryId
  }).populate({
    path: 'pricingId',
    match: { countryId: { $eq: params.countryId } },
  });
};

export const createFeemapping = async (param: IFeeMapping) => {
  return await FeeMappingModel.create(param);
};

export const updateFeemapping = (
  param: Partial<IFeeMapping>
): Promise<IFeeMapping> => {
  return FeeMappingModel.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteFeemapping = async (id: string) => {
  return await FeeMappingModel.findByIdAndDelete(id);
};
