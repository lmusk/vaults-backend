import { Types } from 'mongoose';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';
import { IUser, ORGPermission, IOrgPermission } from '../models';

export const getByPaginate = (
  params: PagenationProps
): Promise<Pagination<IOrgPermission>> => {
  return ORGPermission.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getAll = async (
  user: Partial<IUser>
): Promise<{ label: string; value: string }[]> => {
  const data: IOrgPermission[] = [];

  const recurse = async (id: string): Promise<number[]> => {
    const rows = await ORGPermission.find({ parentId: id });
    if (rows.length == 0) {
      return;
    } else {
      for (let i = 0; i < rows.length; i++) {
        data.push(rows[i]);
        await recurse(rows[i].id);
      }
    }
  };

  if (isSuperAdmin(user.permissionId._id)) {
    return await ORGPermission.aggregate([
      {
        $project: {
          label: '$title',
          value: '$_id',
          id: '$id',
        }
      }
    ]);
  } else {
    const role = await ORGPermission.findById(user.permissionId._id);
    if (!role) return;
    await recurse(role.id);
    const array: any = [];
    for (const i in data) {
      array.push({
        label: data[i].title,
        value: data[i]._id,
        id: data[i].id,
      });
    }
    return array;
  }
};

export const create = async (
  params: Partial<IOrgPermission>
): Promise<IOrgPermission> => {
  let order = 0;
  const lad = await ORGPermission.findOne().sort({ order: -1 });
  if (lad) {
    order = lad.order + 1;
  }
  params.order = order;
  return await ORGPermission.create(params);
};

export const updateOne = (
  params: Partial<IOrgPermission>
): Promise<IOrgPermission> => {
  return ORGPermission.findByIdAndUpdate(params._id, {
    title: params.title,
    description: params.description,
    parentId: params.parentId
  });
};

export const orderUpdate = async ({
  action,
  _id
}: {
  action: string;
  _id: Types.ObjectId;
}): Promise<boolean> => {
  const item = await ORGPermission.findById(_id).lean();
  if (!item) return;
  let upitem = null;
  if (action === 'up') {
    upitem = await ORGPermission.findOne({
      order: {
        $lt: item.order
      }
    })
      .sort({ order: -1 })
      .lean();
  } else {
    upitem = await ORGPermission.findOne({
      order: {
        $gt: item.order
      }
    })
      .sort({ order: 1 })
      .lean();
  }
  if (upitem) {
    await ORGPermission.findByIdAndUpdate(item._id, { order: upitem.order });
    await ORGPermission.findByIdAndUpdate(upitem._id, { order: item.order });
  }
  return true;
};

export const deleteOne = (params: Partial<IOrgPermission>): Promise<any> => {
  return ORGPermission.findByIdAndDelete(params._id);
};
