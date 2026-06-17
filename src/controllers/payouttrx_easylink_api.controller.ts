import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';
import { sendError, sendSuccess } from '../utils';
import httpStatus from 'http-status';
import { getAccessIpAddress, getRandomDigit } from '../utils/library';
import {
  get_currency_country,
  get_purposes,
  get_relationships,
  get_sources,
  get_countries,
  get_banks,
} from '../utils/easylinkApi';

export const get_easylink_currency_country = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_currency_country();
    if (!data) sendError({ res });
    if (data?.err_code)
      sendError({
        res,
        message: 'For now, you cannot get the data'
      });
    sendSuccess({ res, data: data.data });
  }
);

export const get_easylink_sources = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_sources(req.body.destination_country);
    if (!data) sendError({ res });
    if (data?.err_code)
      sendError({
        res,
        message: 'For now, you cannot get the data'
      });
    sendSuccess({ res, data: data.data });
  }
);

export const get_easylink_purposes = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_purposes(req.body.destination_country);
    if (!data) sendError({ res });
    if (data?.err_code)
      sendError({
        res,
        message: 'For now, you cannot get the data'
      });
    sendSuccess({ res, data: data.data });
  }
);

export const get_easylink_relations = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_relationships();
    if (!data) sendError({ res });
    if (data?.err_code)
      sendError({
        res,
        message: 'For now, you cannot get the data'
      });
    sendSuccess({ res, data: data.data });
  }
);

export const get_easylink_countries = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await get_countries();
    if (!data) sendError({ res });
    if (data?.err_code)
      sendError({
        res,
        message: 'For now, you cannot get the data'
      });
    sendSuccess({ res, data: data.data });
  }
);

export const get_easylink_banks = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    console.log(req.body)
    const data = await get_banks(req.body.destination_country);
    if (!data) sendError({ res });
    if (data?.err_code)
      sendError({
        res,
        message: 'For now, you cannot get the data'
      });
    sendSuccess({ res, data: data.data });
  }
);
