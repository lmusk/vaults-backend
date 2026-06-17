import bcrypt from 'bcryptjs';
import httpStatus from 'http-status';
import ApiError from '../utils/apierror';
import { isSuperAdmin, objectId } from '../utils/library';
import { PagenationProps, Pagination } from 'index';

import { ORGUser, IORGUser, EFA } from '../models';
import { sendError } from '../utils';
import { Response } from 'express';
import { getByEmail } from './orguser.service';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { Types } from 'mongoose';
import { organizationAdminUserPermisionId, organizationUserPermisionId } from '../config/status';

interface QueryType {
  [key: string]: string | Date | null | undefined;
  username: string;
  playerId: string;
  firstname: string;
  lastname: string;
  status: string;
  email: string;
  mobilenumber: string;
  createdAt: string | null | undefined;
  customerPermisionId?: any
}

export const getAll = async () => {
  return await ORGUser.find({ isDelete: false });
};


export const get_org_users = async () => {
  return await ORGUser.find({ isDelete: false, permissionId: { $in: [new Types.ObjectId(organizationUserPermisionId), new Types.ObjectId(organizationAdminUserPermisionId)] } });
};

export const getByPaginate = async (
  params: PagenationProps,
  user: IORGUser,
  customerType?: string,
  query?: QueryType
) => {
  // const page = params.page || 1;
  // const limit = params.pageSize || 10;
  // const skip = (page - 1) * limit;

  let match: any = {};
  if (isSuperAdmin(user.permissionId._id)) {
    match = { isDelete: false };
  } else {
    match = {
      $or: [{ createdby: user.email }, { email: user.email }],
      isDelete: false
    };
  }
  // match._id = { $ne: user._id };
  if (query) {
    Object.keys(query).map((key: string) => {
      if (query[key]) match[key] = new RegExp(query[key] as string, 'i');
    });
    delete match.customerPermisionId
    if (query.createdAtFrom) {
      delete match.createdAtFrom;
      delete match.createdAtTo;

      // Convert the query date to a Date object in UTC
      const fromDate = new Date(query.createdAtFrom);
      fromDate.setUTCHours(0, 0, 0, 0);

      // Set up the date range for the entire day in UTC
      let toDate;
      if (query.createdAtTo) {
        toDate = new Date(query.createdAtTo);
      } else {
        toDate = new Date(fromDate);
      }
      toDate.setUTCDate(toDate.getUTCDate() + 1);
      toDate.setUTCHours(0, 0, 0, 0);

      // match.createdAt = {
      //   $gte: fromDate,
      //   $lte: toDate
      // };
    }

    if (query.customerPermisionId && query.customerPermisionId.length) {
      let rows = []
      for (let i in query.customerPermisionId) {
        rows.push(new Types.ObjectId(query.customerPermisionId[i]))
      }
      match.permissionId = {
        $in: rows
      };
    }

  }
  let params_: any = {}
  params_ = params;
  const totalCount = await ORGUser.countDocuments(match);

  const users = await ORGUser.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'orgusers', // Name of the `bankAccount` collection in MongoDB
        localField: 'orguser_id', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: '_id', // Field in the `bankAccount` model
        as: 'orguser_id'
      }
    },
    {
      $unwind: {
        path: '$orguser_id', // Unwind the bankAccount field
        preserveNullAndEmptyArrays: true // Keep users even if they have no bankAccount
      }
    },
    {
      $lookup: {
        from: 'organizationbillings', // Name of the `bankAccount` collection in MongoDB
        localField: 'billing_id', // Field in the `User` model (assumed to reference bankAccount)
        foreignField: '_id', // Field in the `bankAccount` model
        as: 'billing_id'
      }
    },
    {
      $unwind: {
        path: '$billing_id', // Unwind the bankAccount field
        preserveNullAndEmptyArrays: true // Keep users even if they have no bankAccount
      }
    },
    {
      $lookup: {
        from: 'orgpermissions', // Assuming `permissionId` refers to a permissions collection
        localField: 'permissionId',
        foreignField: '_id',
        as: 'permissionId'
      }
    },
    {
      $unwind: '$permissionId' // Deconstruct the array from the lookup
    },
    {
      $sort: {
        createdAt: -1 // Sort by createdAt in descending order
      }
    },
    {
      $skip: params_.page * params_.pageSize
    },
    {
      $limit: params_.pageSize
    },

  ]);

  // Return the paginated result and total count
  return {
    data: users,
    page: params_.page,
    limit: params_.pageSize,
    totalPages: totalCount / params_.pageSize,
    totalCount: totalCount
  };
};

export const create = async (
  params: IORGUser,
  res: Response
): Promise<{ status: boolean; msg?: string; data?: IORGUser }> => {
  if (await ORGUser.isEmailTaken(params.email))
    return { status: false, msg: 'Email is already taken' };
  else if (await ORGUser.isUsernameTaken(params.username))
    return { status: false, msg: 'Username is already taken' };
  else if (await ORGUser.isMobilenumberTaken(params.mobilenumber))
    return { status: false, msg: 'MobileNumber is already taken' };

  await ORGUser.create(params);
  return {
    status: true
  };
};

export const deleteOne = (params: Partial<IORGUser>): Promise<IORGUser> => {
  const newusername = `deleted:${Date.now()}user`;
  const newemail = `deleted:${Date.now()}@gmail`;
  const mobilenumber = `deleted:${Date.now()}mobile`;
  const status = `block`;
  const uprow = {
    isDelete: true,
    username: newusername,
    email: newemail,
    mobilenumber,
    status
  };
  return ORGUser.findByIdAndUpdate(params._id, uprow);
};

export const updateOne = (params: IORGUser): Promise<IORGUser> => {
  return ORGUser.findByIdAndUpdate(params._id, params, { new: true });
};

export const resetPass = async (params: Partial<IORGUser>): Promise<IORGUser> => {
  if (!params.password) return;
  const hash = await bcrypt.hash(params.password, 8);
  return await ORGUser.findByIdAndUpdate(params._id, {
    password: hash,
    password_expired_at: new Date(
      new Date().valueOf() + 90 * 24 * 60 * 60 * 1000
    )
  });
};
export const resetPasswordExpdate = async (
  params: Partial<IORGUser>
): Promise<IORGUser> => {
  if (!params.password_expired_at) return;
  // const hash = await bcrypt.hash(params.password, 8);
  return await ORGUser.findByIdAndUpdate(params._id, {
    password_expired_at: new Date(params.password_expired_at)
  });
};

export const isCurrentPassword = async (params: {
  password: string;
  email: string;
}) => {
  const user = await getByEmail(params.email);
  if (!user) {
    return false;
  }
  const isPasswordMatch = await user.isPasswordMatch(params.password);
  if (!isPasswordMatch) {
    return false;
  } else {
    return true;
  }
};

export const getAdmin = async (user: IORGUser): Promise<IORGUser[]> => {
  const data = [];
  const recurse = async (email: string): Promise<IORGUser[]> => {
    const rows = await ORGUser.find({
      createdby: email,
      isDelete: false
    }).populate('permissionId');
    if (rows.length == 0) {
      return;
    } else {
      for (let i = 0; i < rows.length; i++) {
        data.push(rows[i]);
        await recurse(rows[i].email);
      }
    }
  };

  if (isSuperAdmin(user.permissionId?._id)) {
    return await ORGUser.find({ isDelete: false });
  } else {
    await recurse(user.email);
    data.push(user);
    return data;
  }
};

export const clearTwostep = async (params: Partial<IORGUser>) => {
  return await EFA.deleteMany({ userId: params._id });
};

export const enableTwostep = (params: Partial<IORGUser>): Promise<IORGUser> => {
  const uprow = {
    twostep: params.twostep
  };
  return ORGUser.findByIdAndUpdate(params._id, uprow);
};

export const changeCheckerStatus = async (
  _id: string
): Promise<any | false> => {
  try {
    let currentDocument = await ORGUser.findById(_id);
    let curStatus = Boolean(currentDocument?.isChecker);

    // Update with the reversed status
    await ORGUser.findByIdAndUpdate(
      _id,
      { $set: { isChecker: !curStatus } },
      { new: true }
    );
    return true;
  } catch (err) {
    return false;
  }
};

export const exportCustomer = async (flag: string) => {
  const detail:any = await ORGUser.find().populate("permissionId");
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `CustomerDetail_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;font-size:13px; border-collapse: collapse'>";
      table += '<tr>';
      table += '<th >ID</th>';
      table += '<th >Client</th>';
      table += '<th >Username</th>';
      table += '<th >Email</th>';
      table += '<th >Mobile Number</th>';
      table += '<th >First Name</th>';
      table += '<th >Last Name</th>';
      table += '<th >Middle Name</th>';
      table += '<th >Date of Birth</th>';
      table += '<th >Gender</th>';
      table += '<th >Address Line1</th>';
      table += '<th >Address Line2</th>';
      table += '<th >Door or Building Number</th>';
      table += '<th >Postal Code(ZIP)</th>';
      table += '<th >Select A Country</th>';
      table += '<th >Country State Name</th>';
      table += '<th >City Name</th>';
      table += '<th >Select Nationality</th>';
      table += '<th >Created By</th>';
      table += '<th >Role</th>';
      table += '<th >Status</th>';
      table += '<th >Commission</th>';
      table += '<th >Customer Type</th>';
      table += '<th >Group Type</th>';
      table += '<th >Created At</th>';
      table += '</tr>';

      detail.forEach(function (row:any) {
        table += '<tr>';
        table += '<td>' + row.id + '</td>';
        table += '<td>' + row.selected_client + '</td>';
        table += '<td>' + row.username + '</td>';
        table += '<td>' + row.email + '</td>';
        table += '<td>' + row.mobilenumber + '</td>';
        table += '<td>' + row.firstname + '</td>';
        table += '<td>' + row.lastname + '</td>';
        table += '<td>' + row.middlename + '</td>';
        table += '<td>' + row.dateofbirth + '</td>';
        table += '<td>' + row.gender + '</td>';
        table += '<td>' + row.address1 + '</td>';
        table += '<td>' + row.address2 + '</td>';
        table += '<td>' + row.door_building_num + '</td>';
        table += '<td>' + row.postal_code + '</td>';
        table += '<td>' + row.country_code + '</td>';
        table += '<td>' + row.country_state_name + '</td>';
        table += '<td>' + row.city_name + '</td>';
        // table += '<td>' + row.nationality_code + '</td>';
        table += '<td>' + row.createdby + '</td>';
        table += '<td>' + row.permissionId?.title + '</td>';
        table += '<td>' + row.status + '</td>';
        table += '<td>' + row.commission + '</td>';
        table += '<td>' + row.customerType + '</td>';
        table += '<td>' + row.groupType + '</td>';
        table += '<td>' + row.createdAt + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          id: 'ID',
          selected_client: 'Client',
          username: 'Username',
          email: 'Email',
          mobilenumber: 'Mobile Number',
          firstname: 'First Name',
          lastname: 'Last Name',
          middlename: 'Middle Name',
          dateofbirth: 'Date of Birth',
          gender: 'Gender',
          address1: 'Address Line1',
          address2: 'Address Line2',
          door_building_num: 'Door or Building Number',
          postal_code: 'Postal Code(ZIP',
          country_code: 'Select A Country',
          country_state_name: 'Country State Name',
          city_name: 'City Name',
          // nationality_code: 'Select Nationality',
          createdby: 'Created By',
          permissionId: 'Role',
          status: 'Status',
          commission: 'Commission',
          customerType: 'Customer Type',
          groupType: 'Group Type',
          createdAt: 'Created At'
        }
      ];
      for (let i in detail) {
        rows.push({
          id: detail[i].id,
          selected_client: detail[i].selected_client,
          username: detail[i].username,
          email: detail[i].email,
          mobilenumber: detail[i].mobilenumber,
          firstname: detail[i].firstname,
          lastname: detail[i].lastname,
          middlename: detail[i].middlename,
          dateofbirth: detail[i].dateofbirth,
          gender: detail[i].gender,
          address1: detail[i].address1,
          address2: detail[i].address2,
          door_building_num: detail[i].door_building_num,
          postal_code: detail[i].postal_code,
          country_code: detail[i].country_code,
          country_state_name: detail[i].country_state_name,
          city_name: detail[i].city_name,
          // nationality_code: detail[i].nationality_code,
          createdby: detail[i].createdby,
          permissionId: detail[i].permissionId?.title,
          status: detail[i].status,
          commission: detail[i].commission,
          customerType: detail[i].customerType,
          groupType: detail[i].groupType,
          createdAt: detail[i].createdAt
        });
      }
      filename = `CustomerDeail_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
