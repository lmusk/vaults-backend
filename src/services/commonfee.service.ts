import { Types } from 'mongoose';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';
import { ILocalFee, IMonthlyFee, LocalfeeModel, MonthlyfeeModel } from '../models';


export const getMonthlyfee = async (): Promise<{ item: string; amount: number, validfrom: string, id: string }[]> => {
  return await MonthlyfeeModel.aggregate([
    {
      $project: {
        item: '$item',
        amount: '$amount',
        validfrom: '$validfrom',
        id: '$_id'
      }
    }
  ]);
};

export const deleteMonthlyfee = async (id: string) => {
  return await MonthlyfeeModel.findByIdAndDelete(id);
};

export const createMonthlyfee = async (param: IMonthlyFee) => {
  return await MonthlyfeeModel.create(param);
};

export const updateMonthlyfee = (
  param: Partial<IMonthlyFee>
): Promise<IMonthlyFee> => {
  return MonthlyfeeModel.findByIdAndUpdate(param._id, param, { new: true });
};


// local fee models

export const getLocalfee = async (): Promise<{ item: string; price: number, currency: string, id: string }[]> => {
  return await LocalfeeModel.aggregate([
    {
      $project: {
        item: '$item',
        price: '$price',
        currency: '$currency',
        id: '$_id'
      }
    }
  ]);
};

export const deleteLocalfee = async (id: string) => {
  return await LocalfeeModel.findByIdAndDelete(id);
};

export const createLocalfee = async (param: ILocalFee) => {
  return await LocalfeeModel.create(param);
};

export const updateLocalfee = (
  param: Partial<ILocalFee>
): Promise<ILocalFee> => {
  return LocalfeeModel.findByIdAndUpdate(param._id, param, { new: true });
};