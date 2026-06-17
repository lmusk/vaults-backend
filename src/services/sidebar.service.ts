import { Types } from 'mongoose';
import { SidebarItem } from 'index';
import { Sidebar, ISidebar, IUser } from '../models';
import { getRandomDigit, listToTree, listToTree_ } from '../utils/library';
import { getCmsconfigByType } from './cmsmanage.service';
import { adminLOGO } from '../config/status';

export const create = async (params: ISidebar): Promise<ISidebar> => {
  let order = 0;
  const lad = await Sidebar.findOne({ pid: params.pid }).sort({ order: -1 });
  if (lad) {
    order = lad.order + 1;
  }
  params.order = order;
  params.id = getRandomDigit();
  return await Sidebar.create(params);
};

export const getDeleteIdsService = async (id: number): Promise<number[]> => {
  const data: number[] = [];
  async function fact(pid: number): Promise<void> {
    const child = await Sidebar.find({ pid: pid });
    if (child.length > 0) {
      for (let i = 0; i < child.length; i++) {
        data.push(child[i].id);
        await fact(child[i].id);
      }
    } else {
      return;
    }
  }
  await fact(id);
  data.push(id);
  return data;
};

export const deleteOne = async (_id: Types.ObjectId): Promise<boolean> => {
  const data = await Sidebar.findById(_id);
  if (!data) return;
  const ids = await getDeleteIdsService(data.id);
  await Sidebar.deleteMany({
    id: {
      $in: ids
    }
  });
  return true;
};

export const updateOne = ({
  item,
  _id
}: {
  _id: Types.ObjectId;
  item: Partial<ISidebar>;
}): Promise<ISidebar> => {
  return Sidebar.findByIdAndUpdate(_id, item);
};

export const orderUpdate = async ({
  action,
  _id
}: {
  _id: Types.ObjectId;
  action: string;
}): Promise<boolean> => {
  const item = await Sidebar.findById(_id);
  if (!item) return;
  const roles = await Sidebar.find({ pid: item.pid });
  if (roles.length > 1) {
    if (action === 'up') {
      const array = roles.filter((obj) => obj.order < item.order);
      if (array.length) {
        const maxorder = Math.max.apply(
          null,
          array.map(function (a) {
            return a.order;
          })
        );
        const maxitem = roles.find((obj) => obj.order == maxorder);
        if (!maxitem) return;
        const temp = maxitem.order;
        maxitem.order = item.order;
        item.order = temp;
        await Sidebar.findByIdAndUpdate(maxitem._id, maxitem);
        await Sidebar.findByIdAndUpdate(item._id, item);
      }
    } else {
      const array = roles.filter((obj) => obj.order > item.order);
      if (array.length) {
        const minorder = Math.min.apply(
          null,
          array.map(function (a) {
            return a.order;
          })
        );
        const minitem = roles.find((obj) => obj.order == minorder);
        if (!minitem) return;
        const temp = minitem.order;
        minitem.order = item.order;
        item.order = temp;
        await Sidebar.findByIdAndUpdate(minitem._id, minitem);
        await Sidebar.findByIdAndUpdate(item._id, item);
      }
    }
  }
  return true;
};

export const get = async (): Promise<SidebarItem[]> => {
  const d = await Sidebar.find().sort({ order: 1 });
  const sidebars = listToTree(d);
  return sidebars;
};

export const getByUser = async ({
  user
}: {
  user: IUser;
}) => {
  const role = user.permissionId._id;
  const condition = {
    status: true,
    [`roles.${role}`]: true
  };
  const d = await Sidebar.find(condition).sort({ order: 1 });
  const sidebars = listToTree_(d, true);

  const logo:any = await getCmsconfigByType(adminLOGO)

  return { sidebars: sidebars, list: d, logo: logo?.value};
};
