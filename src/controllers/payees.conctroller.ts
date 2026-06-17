import httpStatus from 'http-status';
import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import { createPayees, getPayeeByPaginate, changeStatus, deletePayee, updatePayees, changeFileName, exportPayee, getAllPayees } from '../services/payees.service'
import { sendError, sendSuccess } from '../utils';
import { isEmpty } from '../utils/empty';
import { isSuperAdmin } from '../utils/library';


export const create_payees = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user
    // if (req.files.length < 3) {
    //   sendError({
    //     res,
    //     message: "Creating Failed.",
    //     code: httpStatus.OK
    //   });
    //   return
    // }
    if (req.body.file1 || req.body.file2 || req.body.file3) {
      const fileNumber = req.files.length
      if (fileNumber == 1) {
        req.body.file1 ? req.body.sender_filename = req.files[0].file : ''
        req.body.file2 ? req.body.receiver_filename = req.files[0].file : ''
        req.body.file3 ? req.body.bank_filename = req.files[0].file : ''
      } else if (fileNumber == 2) {
        if (!req.body.file1) {
          req.body.receiver_filename = req.files[0].file
          req.body.bank_filename = req.files[1].file
        } else if(!req.body.file2){
          req.body.sender_filename = req.files[0].file
          req.body.bank_filename = req.files[1].file
        } else if(!req.body.file3){
          req.body.sender_filename = req.files[0].file
          req.body.receiver_filename = req.files[1].file
        }
      } else if (fileNumber == 3) {
        req.body.sender_filename = req.files[0].filename
        req.body.receiver_filename = req.files[1].filename
        req.body.bank_filename = req.files[2].filename
      }
    }
    !isSuperAdmin(user.permissionId._id) ? req.body.user = req.user._id : ''
    const createdResult = await createPayees(req.body)
    if (createdResult) {
      const pagenation = { page: req.body.page, pageSize: req.body.pageSize }
      const query = {
        sender_company_name: '',
        receiver_company_name: '',
        bank_name: '',
        bank_account_num: '',
        receiver_bank_name: '',
        bank_country: '',
        bic_swift: ''
      }
      const data = await getPayeeByPaginate(pagenation, user, query);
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
export const upload_file = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    if (req.files.length < 1) {
      sendError({
        res,
        message: "Creating Failed.",
        code: httpStatus.OK
      });
      return
    }
    const user = req.user
    const params = {
      _id: req.body._id,
      field: req.body.field,
      filename: req.files[0].filename
    }
    const updatedFileName = await changeFileName(params)
    if (updatedFileName) {
      const pagenation = { page: req.body.page, pageSize: req.body.pageSize }
      const query = {
        sender_company_name: req.body.sender_company_name,
        receiver_company_name: req.body.receiver_company_name,
        bank_name: req.body.bank_name,
        bank_account_num: req.body.bank_account_num,
        receiver_bank_name: req.body.receiver_bank_name,
        bank_country: req.body.bank_country ? req.body.bank_country : '',
        currency: req.body.currency ? req.body.currency : '',
        bic_swift: req.body.bic_swift
      }
      if (isEmpty(query.currency)) delete query.currency
      if (isEmpty(query.bank_country)) delete query.bank_country
      const data = await getPayeeByPaginate(pagenation, user, query);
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

export const get_payees = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user
    const { pagenation, query } = req.body;
    const data = await getPayeeByPaginate(pagenation, user, query);
    sendSuccess({ res, data });
  }
);

export const get_all_payees = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user
    const data = await getAllPayees(user);
    sendSuccess({ res, data });
  }
);


export const change_status = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagenation, isChecked } = req.body;
    const updateStatus = await changeStatus(_id, isChecked)
    if (updateStatus) {
      const data = await getPayeeByPaginate(pagenation, req.user);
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

export const edit_payees = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const user = req.user;
    const { payee, pagenation, query } = req.body;
    const updatedResult = await updatePayees(payee);
    if (updatedResult) {
      const data = await getPayeeByPaginate(pagenation, user, query);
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

export const delete_payees = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, pagenation, query } = req.body;
    const deleteStatus = await deletePayee({ _id });
    if (deleteStatus) {
      const data = await getPayeeByPaginate(pagenation, req.user, query);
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

export const export_payees = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, query } = req.body;
    const data: any = await exportPayee(type, req.user, query);
    if (data) sendSuccess({ res, data })
    else sendError({ res, message: "Can't perform this action", code: httpStatus.OK });

  }
);