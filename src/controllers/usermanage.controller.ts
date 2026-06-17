import httpStatus from 'http-status';
import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import {
  getAll,
  getByPaginate,
  create,
  deleteOne,
  updateOne,
  resetPass,
  isCurrentPassword,
  clearTwostep,
  enableTwostep,
  resetPasswordExpdate,
  changeCheckerStatus,
  exportCustomer,
  get_org_users,
  get_org_customers,
  get_org_adminusers,
  get_org_members
} from '../services/usermanage.service';
import { updateOne as updateOrgUser } from '../services/orgusermanage.service';
import { sendError, sendSuccess } from '../utils';
import { isExpiredPassword } from '../utils/library';
import { User } from '../models';

export const getAllUsers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAll();
    sendSuccess({ res, data });
  }
);

export const getOrgAdminUsers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user
    const data = await get_org_adminusers(user);
    sendSuccess({ res, data });
  }
);

export const getOrgUsers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user
    const data = await get_org_users(user);
    sendSuccess({ res, data });
  }
);

export const getOrgCustomers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user
    const data = await get_org_customers(user);
    sendSuccess({ res, data });
  }
);

export const getOrgMembers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {adminId} = req.body
    const data = await get_org_members(adminId);
    sendSuccess({ res, data });
  }
);

export const getUsers = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { customerType, pagenation, query } = req.body;
    const data = await getByPaginate(pagenation, req.user, customerType, query);
    sendSuccess({ res, data });
  }
);

export const createUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, user, query } = req.body;
    user.createdby = req.user.email;
    const sh = await create(user, res);
    if (sh.status) {
      // await VAccount.findOneAndUpdate(
      //   { _id: user.bankAccount },
      //   { mapped: true }
      // );
      const data = await getByPaginate(pagenation, req.user, null, query);
      sendSuccess({ res, data });
    } else {
      sendError({
        res,
        message: sh.msg,
        code: httpStatus.BAD_REQUEST
      });
    }
  }
);

export const updateUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, user, query } = req.body;
    delete user.password;
    const sh = await updateOne(user);
    if (sh) {
      // await VAccount.findOneAndUpdate(
      // { _id: req.user.bankAccount },
      // { mapped: false }
      // );
      // await VAccount.findOneAndUpdate(
      // { _id: user.bankAccount },
      // { mapped: true }
      // );
      const data = await getByPaginate(pagenation, req.user, null, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteUser = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, _id, query } = req.body;
    const user_ = await User.findOne({ _id })
    const dh = await deleteOne({ _id });
    if (dh) {
      const io = req.app.get('socketio');
      io.emit('logout', { [user_.email]: true });
      const data = await getByPaginate(pagenation, req.user, null, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteUserProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id } = req.body;
    const dh = await deleteOne({ _id });
    if (dh) {
      sendSuccess({ res });
    } else {
      sendError({ res });
    }
  }
);

export const reset = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, password } = req.body;
    const io = req.app.get('socketio');
    const updated = await resetPass({ _id, password });
    if (updated) {
      io.emit('logout', { [updated.email]: true });
      sendSuccess({ res });
    } else {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
    }
  }
);

export const reset_expdate = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, password_expired_at } = req.body;
    const updated = await resetPasswordExpdate({ _id, password_expired_at });
    if (updated) {
      sendSuccess({ res });
    } else {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
    }
  }
);

export const is_currentpassword = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { password } = req.body;
    const updated = await isCurrentPassword({
      password,
      email: req.user.email
    }, req.user);
    if (updated) {
      sendSuccess({ res });
    } else {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
    }
  }
);

export const clear_twostep = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagenation, query } = req.body;
    const updated = await clearTwostep({ _id });
    if (updated) {
      const data = await getByPaginate(pagenation, req.user, null, query);
      sendSuccess({ res, data });
    } else {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
    }
  }
);

export const enable_twostep = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagenation, twostep, query } = req.body;
    const updated = await enableTwostep({ _id, twostep });
    if (updated) {
      const data = await getByPaginate(pagenation, req.user, null, query);
      sendSuccess({ res, data });
    } else {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
    }
  }
);

export const change_checkerstatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagination, query } = req.body;
    const updated = await changeCheckerStatus(_id);
    if (updated) {
      const data = await getByPaginate(pagination, req.user, null, query);
      sendSuccess({ res, data });
    } else {
      sendError({
        res,
        message: "Can't perform this action",
        code: httpStatus.OK
      });
    }
  }
);

export const updateProfile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { updatedProfile } = req.body;
    let sh: any = null
    if (req.user.isOrg) {
      sh = await updateOrgUser(updatedProfile);
    } else {
      sh = await updateOne(updatedProfile);
    }
    if (sh) {
      sendSuccess({
        res,
        data: { ...sh._doc, isExpiredPassword: isExpiredPassword(sh as any) }
      });
    } else {
      sendError({
        res,
        message: 'server error',
        code: httpStatus.OK
      });
    }
  }
);

export const uploadAvatar = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id } = req.body;
    const image = req.files.image;
    let sh: any = null
    if (req.user.isOrg) {
      sh = await updateOrgUser({ image, _id } as any);
    } else {
      sh = await updateOne({ image, _id } as any);
    }
    if (sh) {
      sendSuccess({
        res,
        data: { ...sh._doc, isExpiredPassword: isExpiredPassword(sh as any) }
      });
    } else {
      sendError({
        res,
        message: 'server error',
        code: httpStatus.OK
      });
    }
  }
);

export const export_customer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const data = await exportCustomer(type);
    sendSuccess({ res, data });
  }
)