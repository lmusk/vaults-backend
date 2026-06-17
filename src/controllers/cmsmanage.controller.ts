import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import {
  getAvailable,
  getCmsconfig,
  updateCmsconfig,
  export_UI_role_s,
  getCmsconfigByType
} from '../services/cmsmanage.service';

import {
  getCmsconfig as orggetCmsconfig,
  updateCmsconfig as orgupdateCmsconfig,
  export_UI_role_s as orgexport_UI_role_s,
} from '../services/orgcmsmanage.service';
import httpStatus from 'http-status';

export const get_ui_role_config = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const data = await getCmsconfig(params);
    sendSuccess({ res, data });
  }
);

export const set_ui_role_config = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const result = await updateCmsconfig(params);
    if (result) {
      sendSuccess({ res, data: result });
    } else {
      sendError({ res });
    }
  }
);

export const export_UI_role = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, data } = req.body;
    const dh = await export_UI_role_s(type, data);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      sendSuccess({ res, message: 'Success.', data: dh });
    }
  }
);

export const get_available_download = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const result = await getAvailable(req.user, req.body.type);
    if (result) {
      sendSuccess({ res, data: true });
    } else {
      sendSuccess({ res, data: false });
    }
  }
);

export const upload_logo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = { type: "logo", value: req.files.logo }
    const result = await updateCmsconfig(params);
    if (result) {
      sendSuccess({ res, data: result });
    } else {
      sendError({ res });
    }
  }
);

export const get_cmsconfig_type = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const data = await getCmsconfigByType(type);
    if (data) {
      sendSuccess({ res, data });
    } else {
      sendError({ res, code: 200 });
    }
  }
);

export const orgget_ui_role_config = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const data = await orggetCmsconfig(params);
    sendSuccess({ res, data });
  }
);

export const orgset_ui_role_config = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const result = await orgupdateCmsconfig(params);
    if (result) {
      sendSuccess({ res, data: result });
    } else {
      sendError({ res });
    }
  }
);

export const orgexport_UI_role = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, data } = req.body;
    const dh = await orgexport_UI_role_s(type, data);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      sendSuccess({ res, message: 'Success.', data: dh });
    }
  }
);
