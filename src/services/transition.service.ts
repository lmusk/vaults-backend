import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';
import { IUser, transition_audit } from '../models';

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
  query?: any
) => {
  const page = params.page || 1;
  const limit = params.pageSize || 10;
  const skip = (page - 1) * limit;
  let match: any = {};
  if (!isSuperAdmin(user.permissionId._id)) return false;

  if (query) {
    Object.keys(query).map((key: any) => {
      if (query[key] && key.indexOf('At') === -1 && key.indexOf('Date') === -1)
        match[key] = new RegExp(query[key] as string, 'i');
    });
    const previousCheckedDate =
      makingDateQuery(
        'previousCheckedDate',
        query?.previousCheckedDate.start,
        query?.previousCheckedDate.end
      ) ?? {};
    const createdAt =
      makingDateQuery(
        'createdAt',
        query?.createdAt.start,
        query?.createdAt.end
      ) ?? {};
    match = { ...match, ...createdAt, ...previousCheckedDate };
  }
  const transition = await transition_audit.aggregate([
    {
      $match: match
    },
    {
      $sort: {
        createdAt: -1
      }
    },
    {
      $skip: skip // Skip the documents for pagination
    },
    {
      $limit: limit // Limit the number of documents for pagination
    }
  ]);

  const totalCount = await transition_audit.countDocuments(match);
  const totalPages = totalCount / limit;
  // Return the paginated result and total count
  return {
    data: transition,
    totalCount,
    page,
    limit,
    totalPages
  };
};

export const transitionCreate = async (data: any) => {
  try {
    await transition_audit.create(data);
  } catch (e) {
    return false;
  }
  return true;
};
