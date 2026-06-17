import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { ClientUser, IUser, User } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';
import { Types } from 'mongoose';

interface QueryType {
  user_id: Types.ObjectId | string;
  pspName: string;
  vir_acc_num: string;
  cross_border_bank: string;
  pro_name: string;
  createdAt: {
    start: null | string;
    end: null | string;
  };
}

const makingDateQuery = (
  keyName: string,
  startDate: string,
  endDate: string
) => {
  if (!startDate) return null;
  const fromDate = new Date(startDate);
  fromDate.setUTCHours(0, 0, 0, 0);
  // Set up the date range for the entire day in UTC
  let toDate;
  if (endDate) {
    toDate = new Date(endDate);
  } else {
    toDate = new Date(fromDate);
  }
  toDate.setUTCDate(toDate.getUTCDate() + 1);
  toDate.setUTCHours(0, 0, 0, 0);

  return {
    [keyName]: {
      $gte: fromDate,
      $lt: toDate
    }
  };
};

export const getByPaginate = async (
  params: PagenationProps,
  user: IUser,
  query?: QueryType
) => {
  // const page = params.page || 1;
  // const limit = params.pageSize || 10;
  // const skip = (page - 1) * limit;
  let user_id: any = query?.user_id;
  let createdAt;

  if (!isSuperAdmin(user.permissionId._id)) {
    user_id = user._id;
  }

  if (query) {
    createdAt = makingDateQuery(
        'createdAt',
        query.createdAt?.start,
        query.createdAt?.end
      ) ?? {};
  }


  let query_:any = {}
  if (query) {
    query_ = {
      ...createdAt, 
      user_id,
      pro_name: new RegExp(query['pro_name'], 'i')
    }
    if (query.pspName && query.pspName.length) {
      query_.pspName = query.pspName
    }
    if (query.cross_border_bank && query.cross_border_bank.length) {
      query_.cross_border_bank = new Types.ObjectId(query.cross_border_bank)
    }
    if (query.vir_acc_num && query.vir_acc_num.length) {
      query_.vir_acc_num = new Types.ObjectId(query.vir_acc_num)
    }
    if (user_id && user_id.length) {
      query_.user_id = new Types.ObjectId(user_id)
    } else {
      delete query_.user_id;
    }
  }
  return await ClientUser.paginate(query_, {
    page: params.page,
    limit: params.pageSize,
    sortBy: 'createdAt:asc',
    populate: 'cross_border_bank,vir_acc_num,user_id,pspName'
  })
  // const IbanInfoes = await ClientUser.find(query_).sort({
  //   'IBAN_ass.createdAt': -1
  // }).skip(skip).limit(limit).populate("iban_acc_num","accountNumber").populate("vir_acc_num","accountNumber").populate("user_id","email").populate("pspName","name");
  // const totalCount = await ClientUser.countDocuments(query_)
  // // const totalCount = await ClientUser.countDocuments({ user_id: user_id });
  // //   {
  // //     $match: { ...otherMatch, ...createdAt, user_id }
  // //   },
  // //   {
  // //     $sort: {
  // //       'IBAN_ass.createdAt': -1
  // //     }
  // //   },
  // //   {
  // //     $skip: skip // Skip the documents for pagination
  // //   },
  // //   {
  // //     $limit: limit // Limit the number of documents for pagination
  // //   }
  // // ]);

  // const totalPages = totalCount / limit;
  // // Return the paginated result and total count
  // return {
  //   data: IbanInfoes,
  //   totalCount,
  //   page,
  //   limit,
  //   totalPages
  // };
};

export const create = async (params: any): Promise<any | false> => {
  try {
    // let user = await User.findOne({ user_id: params.userEmail });
    // if (!user)
    //   return {
    //     status: false,
    //     message: "This email didn't register"
    //   };
    // let result = await ClientUser.findOne({
    //   pspName: params.pspName,
    //   pro_name: params.pro_name
    // });
    // if (result) return { status: false, message: 'Already Exists.' };
    // else 
    ClientUser.create(params);
    return { status: true };
  } catch (err) {
    return false;
  }
};

export const update_IBAN_ass_s = async (params: any): Promise<any | false> => {
  try {
    await ClientUser.findOneAndUpdate({ _id: params._id }, params);
    return { status: true };
  } catch (err) {
    return {
      status: false,
      message: 'Error occurred while updating database.'
    };
  }
};

export const export_IBAN_s = async (flag: string, user: any) => {
  let statement:any = [];
  if (isSuperAdmin(user.permissionId._id)) {
    statement = await ClientUser.find().populate('cross_border_bank').populate("vir_acc_num").populate("user_id");
  } else {
    statement = await ClientUser.find({ user_id: user._id }).populate('cross_border_bank').populate("vir_acc_num").populate("user_id");
  }

  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Client User IBAN Virtual Account${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >Customer UserID</th>';
      table += '<th >PSP Name</th>';
      table += '<th >Cross Border Bank Account Number</th>';
      table += '<th >Client Virtual Account Number</th>';
      table += '<th >Project Name</th>';
      table += '<th >Created At</th>';
      table += '<th >Updated At</th>';
      table += '</tr>';

      statement.forEach(function (row:any) {
        table += '<tr>';
        table += '<td>' + row.user_id.email + '</td>';
        table += '<td>' + row.pspName + '</td>';
        table += '<td>' + (row.cross_border_bank ? row.cross_border_bank.account_number:"") + '</td>';
        table += '<td>' + row.vir_acc_num.accountNumber + '</td>';
        table += '<td>' + row.pro_name + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '<td>' + new Date(row.updatedAt).toDateString() + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          userEmail: 'Customer UserID',
          pspName: 'PSP Name',
          cross_border_bank: 'Cross Border Bank Account Number',
          vir_acc_num: 'Client Virtual Account Number',
          pro_name: 'Project Name',
          createdAt: 'Created At',
          updatedAt: 'Client Postal "Updated At"'
        }
      ];
      for (let i in statement) {
        rows.push({
          userEmail: statement[i].user_id.email,
          pspName: statement[i].pspName,
          cross_border_bank: statement[i].cross_border_bank? statement[i].cross_border_bank.account_number:"",
          vir_acc_num: statement[i].vir_acc_num.accountNumber,
          pro_name: statement[i].pro_name,
          createdAt: new Date(statement[i].createdAt).toDateString(),
          updatedAt: new Date(statement[i].updatedAt).toDateString()
        });
      }
      filename = `Client User IBAN Virtual Account${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};

export const getIBANList = async () => {
  return await ClientUser.find().populate("pspName","name").populate("cross_border_bank","bank_name").populate("vir_acc_num","accountNumber");
};
export const delete_IBAN_ass_s = async (params: any): Promise<any | false> => {
  try {
    await ClientUser.findOneAndDelete({ _id: params });
    return { status: true };
  } catch (err) {
    return {
      status: false,
      message: 'Error occurred while updating database.'
    };
  }
};