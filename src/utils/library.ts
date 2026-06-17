import { Types } from 'mongoose';
import { customerPermissionId, superPermissionId } from '../config';
import { Request, SidebarItem, NextFunction, Response } from '../types';
import { ISidebar, IUser } from '../models';
import { organizationAdminUserPermisionId, organizationCustomerPermisionId, organizationUserPermisionId, VATYPE } from '../config/status';

export const getRandomDigit = (): number => {
  const a = new Date().valueOf().toString();
  return Number(a.slice(a.length - 1 - 7, a.length - 1));
};


export const getUniqueDigit = (): number => {
  const a = new Date().valueOf().toString();
  return Math.floor(100000000 + Math.random() * 900000000) + Number(a.slice(a.length - 1 - 7, a.length - 1));
};


export const getAccessIpAddress = (req: Request): string => {
  const forwarded = req.headers['x-forwarded-for'] as string;
  const ips = forwarded
    ? forwarded.split(/, /)[0]
    : req.connection.remoteAddress;
  const ip =
    ips && ips.length > 0 && ips.indexOf(',') ? ips.split(',')[0] : null;
  return ip;
};

export const listToTree = (list: ISidebar[], sort = false): SidebarItem[] => {
  let i;
  let node: any;
  const map: { [key: number]: number } = {};
  const roots: SidebarItem[] = [];
  for (i = 0; i < list.length; i += 1) {
    map[list[i].id] = i; // initialize the map
    list[i].children = []; // initialize the children
  }

  for (i = 0; i < list.length; i += 1) {
    node = list[i];
    if (node.pid !== 0) {
      if (list[map[node.pid]]) {
        list[map[node.pid]].children.push(
          sort
            ? node.children.length
              ? {
                icon: node.icon,
                path: node.navLink,
                title: node.title,
                children: node.children
              }
              : {
                icon: node.icon,
                path: node.navLink,
                title: node.title
              }
            : node
        );
        // return;
      } else {
        // return;
      }
      // if you have dangling branches check that map[node.parentId] exists
    } else {
      roots.push(
        sort
          ? node.children.length
            ? {
              icon: node.icon,
              path: node.navLink,
              title: node.title,
              children: node.children
            }
            : {
              icon: node.icon,
              path: node.navLink,
              title: node.title
            }
          : node
      );
    }
  }
  return roots;
};

export const listToTree_ = (list: ISidebar[], sort = false): SidebarItem[] => {
  let i;
  let node: any;
  const map: { [key: number]: number } = {};
  const roots: SidebarItem[] = [];
  for (i = 0; i < list.length; i += 1) {
    map[list[i].id] = i; // initialize the map
    list[i].children = []; // initialize the children
  }

  for (i = 0; i < list.length; i += 1) {
    node = list[i];
    if (node.pid !== 0) {
      if (list[map[node.pid]]) {
        list[map[node.pid]].children.push({
          icon: node.icon,
          path: node.navLink,
          title: node.title,
          children: node.children,
          _id: node._id,
        });
        // return;
      } else {
        // return;
      }
      // if you have dangling branches check that map[node.parentId] exists
    } else {
      roots.push({
        icon: node.icon,
        path: node.navLink,
        title: node.title,
        children: node.children,
        _id: node._id,
      });
    }
  }
  return roots;
};

export const isSuperAdmin = (id: Types.ObjectId): boolean => {
  const superadmins = [superPermissionId];
  if (superadmins.indexOf(String(id)) == -1) {
    return false;
  } else {
    return true;
  }
};

export const isOrgCustomer = (id: Types.ObjectId): boolean => {
  const orgcustomer = [organizationCustomerPermisionId];
  if (orgcustomer.indexOf(String(id)) == -1) {
    return false;
  } else {
    return true;
  }
};

export const isOrgAdmin = (id: Types.ObjectId): boolean => {
  const orgadmins = [organizationAdminUserPermisionId];
  if (orgadmins.indexOf(String(id)) == -1) {
    return false;
  } else {
    return true;
  }
};

export const isOrgUser = (id: Types.ObjectId): boolean => {
  const orguser = [organizationUserPermisionId];
  if (orguser.indexOf(String(id)) == -1) {
    return false;
  } else {
    return true;
  }
}

export const objectId = (id: string): Types.ObjectId => {
  return new Types.ObjectId(id);
};

export const imageMulti = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let d = req.files;
  let row: any = {};
  for (let i in d) {
    row[d[i].fieldname] = d[i].filename;
  }
  req.files = row;
  return next();
};


export const isExpiredPassword = (user: IUser) => {
  return user.password_expired_at && user.password_expired_at > new Date() ? false : true;
}

export const generateRandomString = (length: number) => {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:'\",.<>/?";
  let randomString = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    randomString += charset[randomIndex];
  }

  return randomString;
}

export const generatePassword = () => {
  let chars = "0123456789abcdefghijklmnopqrstuvwxyz!@#$%^&*()ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let passwordLength = 12;
  let password = "";
  for (let i = 0; i <= passwordLength; i++) {
    let randomNumber = Math.floor(Math.random() * chars.length);
    password += chars.substring(randomNumber, randomNumber + 1);
  }
  return password
}

export const generateOnlyLetterRandomString = (length: number) => {
  const charset = "abcdefghijklmnopqrstuvwxyz";
  let randomString = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    randomString += charset[randomIndex];
  }

  return randomString;
}
