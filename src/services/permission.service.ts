import { Types } from 'mongoose';
import { isSuperAdmin } from '../utils/library';
import { PagenationProps, Pagination } from 'index';
import { Permission, IUser, IPermission } from '../models';

export const getByPaginate = (
  params: PagenationProps
): Promise<Pagination<IPermission>> => {
  return Permission.paginate(
    {},
    { page: params.page, limit: params.pageSize, sortBy: 'order:asc' }
  );
};

export const getAll = async (
  user: Partial<IUser>
): Promise<{ label: string; value: string }[]> => {
  const data: IPermission[] = [];

  const recurse = async (id: string): Promise<number[]> => {
    const rows = await Permission.find({ parentId: id });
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
    return await Permission.aggregate([
      {
        $project: {
          label: '$title',
          value: '$_id',
          id: '$id',
        }
      }
    ]);
  } else {
    const role = await Permission.findById(user.permissionId._id);
    if (!role) return;
    await recurse(role.id);
    const array:any = [];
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
  params: Partial<IPermission>
): Promise<IPermission> => {
  let order = 0;
  const lad = await Permission.findOne().sort({ order: -1 });
  if (lad) {
    order = lad.order + 1;
  }
  params.order = order;
  return await Permission.create(params);
};

export const updateOne = (
  params: Partial<IPermission>
): Promise<IPermission> => {
  return Permission.findByIdAndUpdate(params._id, {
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
  const item = await Permission.findById(_id).lean();
  if (!item) return;
  let upitem = null;
  if (action === 'up') {
    upitem = await Permission.findOne({
      order: {
        $lt: item.order
      }
    })
      .sort({ order: -1 })
      .lean();
  } else {
    upitem = await Permission.findOne({
      order: {
        $gt: item.order
      }
    })
      .sort({ order: 1 })
      .lean();
  }
  if (upitem) {
    await Permission.findByIdAndUpdate(item._id, { order: upitem.order });
    await Permission.findByIdAndUpdate(upitem._id, { order: item.order });
  }
  return true;
};

export const deleteOne = (params: Partial<IPermission>): Promise<any> => {
  return Permission.findByIdAndDelete(params._id);
};
