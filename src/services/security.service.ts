import { PagenationProps, Pagination } from 'index';
import {
  Blacklist,
  BlaclistType,
  IUser,
  Security,
  SecurityType,
  User
} from '../models';
import { create_pdf_file } from '../utils/csvexport';
import { create_csv_file } from '../utils/csvexport';
import { isSuperAdmin } from '../utils/library';

export const getByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: any
) => {
  if (!isSuperAdmin(user.permissionId._id)) return false;
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let emailMatch: any = { isDelete: false };
  let ipMatch: any = {};
  if (query) {
    Object.keys(query).map((key: string) => {
      if (query[key] && key != 'username')
        ipMatch[`whitelist.${key}`] = new RegExp(query[key] as string, 'i');
      else if (query[key] && key == 'username')
        emailMatch[key] = new RegExp(query[key] as string, 'i');
    });
    if (query.deletedAtFrom) {
      delete ipMatch['whitelist.deletedAtFrom'];
      delete ipMatch['whitelist.deletedAtTo'];

      // Convert the query date to a Date object in UTC
      // const fromDate = new Date(query.deletedAtFrom);
      // fromDate.setUTCHours(0, 0, 0, 0);

      // // Set up the date range for the entire day in UTC
      // let toDate;
      // if (query.deletedAtTo) {
      //   toDate = new Date(query.deletedAtTo);
      // } else {
      //   toDate = new Date(fromDate);
      // }
      // toDate.setUTCDate(toDate.getUTCDate() + 1);
      // toDate.setUTCHours(0, 0, 0, 0);

      // ipMatch.deletedAt = {
      //   $gte: fromDate,
      //   $lt: toDate
      // };
    }
  }
  const users = await User.aggregate([
    {
      $match: emailMatch
    },
    {
      $lookup: {
        from: 'whitelists', // Name of the `bankAccount` collection in MongoDB
        localField: '_id', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: 'userId', // Field in the `bankAccount` model
        as: 'whitelist'
      }
    },
    {
      $project: {
        username: 1,
        whitelist: 1,
        _id: 1,
        id: 1
      }
    },
    {
      $match: ipMatch
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);

  const totalCount = await User.countDocuments(emailMatch);
  const totalPages = totalCount / limit;
  const users_ = users.map((user) => ({
    username: user.username,
    id: user.id,
    userId: user._id,
    ...(user.whitelist?.[0] ?? {})
  }));
  // Return the paginated result and total count
  return {
    data: users_,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const update = async (params: any): Promise<SecurityType> => {
  const deleteInfo =
    params.deletedIPlist?.length > 0
      ? { deletedip: params.deletedIPlist, deletedAt: Date.now() }
      : {};
  return Security.findOneAndUpdate(
    { userId: params.userId },
    {
      pspName: params.pspName,
      ipaddress: params.ipaddress,
      ...deleteInfo
    },
    { upsert: true, new: true }
  );
};

export const exportData = async (flag: string, user: any) => {
  const users = await User.aggregate([
    {
      $lookup: {
        from: 'whitelists', // Name of the `bankAccount` collection in MongoDB
        localField: '_id', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: 'userId', // Field in the `bankAccount` model
        as: 'whitelist'
      }
    },
    {
      $unwind: '$whitelist'
    },
    {
      $project: {
        username: 1,
        whitelist: 1,
        _id: 1,
        id: 1
      }
    }
  ]);
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `security-whtie-list_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >User Name</th>';
      table += '<th >IP</th>';
      table += '<th >Deleted IP</th>';
      table += '<th >Deleted At</th>';
      table += '</tr>';

      users.forEach(function (row) {
        table += '<tr>';
        table += '<td>' + row.username + '</td>';
        table += '<td>' + row.whitelist.ipaddress + '</td>';
        table += '<td>' + row.whitelist.deletedip?.join(', ') + '</td>';
        table += '<td>' + row.whitelist.deletedAt?.toDateString() + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          username: 'User Name',
          ipaddress: 'IP',
          deletedip: 'Deleted IP',
          deletedAt: 'Deleted At'
        }
      ];
      for (let i in users) {
        rows.push({
          username: users[i].username,
          ipaddress: users[i].whitelist.ipaddress?.join(', '),
          deletedip: users[i].whitelist.deletedip?.join(', '),
          deletedAt: users[i].whitelist.deletedAt?.toDateString()
        });
      }
      filename = `security-whtie-list_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const getblacklistByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: any
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let emailMatch: any = { isDelete: false };
  let ipMatch: any = {};

  if (query) {

    Object.keys(query).map((key: string) => {
      if (query[key] && key != 'username')
        ipMatch[`blacklist.${key}`] = new RegExp(query[key] as string, 'i');
      else if (query[key] && key == 'username')
        emailMatch[key] = new RegExp(query[key] as string, 'i');
    });
  }
  const users = await User.aggregate([
    {
        $match: emailMatch
    },
    {
      $lookup: {
        from: 'blacklists', // Name of the `bankAccount` collection in MongoDB
        localField: '_id', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: 'userId', // Field in the `bankAccount` model
        as: 'blacklist'
      }
    },
    {
      $match: ipMatch
    },
    {
      $project: {
        username: 1,
        blacklist: 1,
        _id: 1,
        id: 1
      }
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);

  const totalCount = await User.countDocuments(emailMatch);
  const totalPages = totalCount / limit;
  const users_ = users.map((user) => ({
    username: user.username,
    id: user.id,
    userId: user._id,
    ...(user.blacklist?.[0] ?? {})
  }));
  // Return the paginated result and total count
  return {
    data: users_,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const updateblacklist = async (params: any): Promise<BlaclistType> => {
  return Blacklist.findOneAndUpdate(
    { userId: params.userId },
    { bankaccount: params.bankaccount, pspName: params.pspName },
    { upsert: true, new: true }
  );
};
