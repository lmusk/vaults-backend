import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  getGroupByPaginate,
  getAllFeecountry,
  getFeecountry,
  deleteFeecountry,
  createFeecountry,
  getFeepricingByCountry,
  createFeepricing,
  updateFeepricing,
  deleteFeepricing,
  getFeemapping,
  createFeemapping,
  updateFeemapping,
  deleteFeemapping,
  getFeemappingForPlayer
} from '../services/feesetupmanage.service';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';

export const get_allfeecountry = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getAllFeecountry();
    sendSuccess({ res, data });
  }
);

export const get_feecountry = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getFeecountry(req.body.pagenation);
    sendSuccess({ res, data });
  }
);

export const create_feecountry = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, param } = req.body;
    const templates = await createFeecountry(param);
    if (templates) {
      const data = await getGroupByPaginate(pagination);
      sendSuccess({
        res,
        message: 'DataCenter created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const delete_feecountry = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteFeecountry(_id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getGroupByPaginate(pagination);
      sendSuccess({
        res,
        message: 'Datacenters loaded successfully from database.',
        data
      });
    }
  }
);

/// fee pricing services

export const get_feepricing_by_country = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getFeepricingByCountry(req.body.countryId);
    sendSuccess({ res, data });
  }
);

export const create_feepricing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const templates = await createFeepricing(params);
    if (templates) {
      const data = await getFeepricingByCountry(params.countryId);
      sendSuccess({
        res,
        message: 'DataCenter created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const update_feepricing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const dh = await updateFeepricing(params);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getFeepricingByCountry(params.countryId);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

export const delete_feepricing = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { countryId, _id } = req.body;
    const dh = await deleteFeepricing(_id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getFeepricingByCountry(countryId);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);

/// fee mapping service

export const get_feemapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;

    if (params?.endpointType == 'player') {    // player side endpoint
      const data = await getFeemappingForPlayer(params);
      sendSuccess({ res, data });
    } else {                                  // admin side endpoint
      const data = await getFeemapping(params);
      sendSuccess({ res, data });
    }
  }
);

export const create_feemapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const getParams = params;
    const templates = await createFeemapping(params);
    if (templates) {
      const data = await getFeemapping(getParams);
      sendSuccess({
        res,
        message: 'Feepricing created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const update_feemapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body
    const getParams = params
    const templates = await updateFeemapping(params);
    if (templates) {
      const data = await getFeemapping(getParams);
      sendSuccess({
        res,
        message: 'Feepricing created successfully',
        data
      });
    } else {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    }
  }
);

export const delete_feemapping = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const params = req.body;
    const dh = await deleteFeemapping(params.id);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      const data = await getFeemapping(params);
      sendSuccess({ res, message: 'Successfully deleted.', data });
    }
  }
);