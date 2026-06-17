import httpStatus from 'http-status';
import { PagenationProps, Pagination } from 'index';
import { Customer, ICustomer } from '../models';
import { sendError, sendSuccess } from '../utils';
import { Response } from 'express';

export const getCustomerByPaginate = (
  type: string,
  params: PagenationProps,
  user: any
): Promise<Pagination<ICustomer>> => {
  if (user.permissionId.title == 'superadmin') {
    const filter = type != "" ?  {type: type} : {}
    return Customer.paginate(
      filter,
      {
        page: params.page,
        limit: params.pageSize,
        sortBy: 'order:asc',
        populate: 'createdBy'
      }
    );
  }
  const filter = type != "" ?  {createdBy: user._id, type: type} : {createdBy: user._id}

  return Customer.paginate(
    { createdBy: user._id, type: type },
    {
      page: params.page,
      limit: params.pageSize,
      sortBy: 'order:asc',
      populate: 'createdBy'
    }
  );
};
export const createCustomer = async (
  params: ICustomer,
  res: Response
): Promise<ICustomer | false> => {
  if (await Customer.isLoginIdTaken(params.loginId)) {
    sendError({
      res,
      message: 'Customer Login ID is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }
  return await Customer.create(params);
};

export const updateCustomer = (
  param: Partial<ICustomer>
): Promise<ICustomer> => {
  return Customer.findByIdAndUpdate(param.id, param, { new: true });
};

export const deleteCustomer = async (id: string) => {
  return await Customer.findByIdAndDelete(id);
};
