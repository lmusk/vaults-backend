import { Types } from 'mongoose';
import { PagenationProps } from 'index';
import {
  TypeOfTrx,
  ITypeofTrx,
} from '../models';

export const getByPaginate = async (params: PagenationProps) => {
  return await TypeOfTrx.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getAll = async (): Promise<{ label: string; value: string }[]> => {
  return await TypeOfTrx.aggregate([
    {
      $project: {
        label: '$typeoftransaction',
        value: '$_id'
      }
    }
  ]);
};

export const getOne = async (_id: string) => {
  return await TypeOfTrx.findOne({ _id });
};

export const createTypeoftrx = async (params: ITypeofTrx) => {
  let params_: any = params;

  let order = 0;
  let topitem: any = await TypeOfTrx.find()
    .sort({ order: -1 })
    .skip(0)
    .limit(1);
  if (topitem && topitem.length > 0) {
    order = topitem[0].order + 1;
  }
  params_['order'] = order;

  return await TypeOfTrx.create(params_);
};

export const changeOrderTypeoftrx = async (flag: boolean, data: any) => {
  let row = data;
  let item = null;
  if (flag) {
    item = await TypeOfTrx.findOne({ order: { $lte: data.order - 1 } }).sort(
      { order: -1 }
    );
  } else {
    item = await TypeOfTrx.findOne({ order: { $gte: data.order + 1 } }).sort(
      { order: 1 }
    );
  }
  if (item) {
    let temp = item.order;
    item.order = row.order;
    row.order = temp;
    await TypeOfTrx.findOneAndUpdate(
      { _id: item._id },
      { order: item.order }
    );
    await TypeOfTrx.findOneAndUpdate({ _id: row.id }, { order: row.order });
  }

  return true;
};

export const deleteTypeoftrx = async (params: string) => {
  return await TypeOfTrx.findByIdAndDelete(params);
};

export const editTypeoftrx = async ({
  typeoftransaction,
  _id
}: {
  typeoftransaction: string;
  _id: Types.ObjectId;
}) => {
  const up = {
    typeoftransaction
  };
  return await TypeOfTrx.findOneAndUpdate({ _id }, up);
};