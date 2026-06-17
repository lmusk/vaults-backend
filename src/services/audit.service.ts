import { PagenationProps } from 'index';
import { Audit, IAudit, ORGAudit } from '../models';

export const getAuditByPaginate = async (
  params: PagenationProps,
  query?: any
) => {
  let match: any = {};
  if (query) {
    Object.keys(query).map((key: string) => {
      if (query[key] && key !== 'userID')
        match[key] = new RegExp(query[key] as string, 'i');
    });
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

      match.createdAt = {
        $gte: fromDate,
        $lt: toDate
      };
    }
  }
  query.userID = query?.userID ?? '';
  let result = await Audit.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'userId'
      }
    },
    {
      $match: { 'userId.email': new RegExp(query?.userID, 'i') } // 'i' for case-insensitive search
    },
    {
      $unwind: '$userId'
    },
    {
      $sort: {
        createdAt: -1
      }
    },
    {
      $skip: params.page * params.pageSize
    },
    {
      $limit: params.pageSize
    }
  ]);

  let totalCount = await Audit.aggregate([
    {
      $match: match
    },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'userId'
      }
    },
    {
      $match: { 'userId.email': new RegExp(query?.userID, 'i') } // 'i' for case-insensitive search
    },
    {
      $count: 'totalCount' // Count the total documents
    }
  ]);
  const totalDocuments = totalCount.length > 0 ? totalCount[0].totalCount : 0;
  return {
    data: result,
    page: params.page,
    limit: params.pageSize,
    totalPages: totalDocuments / params.pageSize,
    totalCount: totalDocuments
  };
};

export const createAudit = async (
  params: Partial<IAudit>
): Promise<IAudit | false> => {
  if (params?.isOrg) {
    return await ORGAudit.create(params);
  } else {
    return await Audit.create(params);
  }
};
