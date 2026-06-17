import catchAsync from '../utils/catchasync';
import { Request, Response } from '../types';

import { sendError, sendSuccess } from '../utils';
import {
  getIdType,
  getCountry,
  getProvince,
  getCity,
  getSuburb,
  getArea,
  getBank,
  getSourceOfFund,
  getPurposeOfFund
} from '../utils/remitProapi';


export const getRemitPro_idTypes = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await getIdType();
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_countries = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await getCountry();
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_provinces = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {countryId} = req.body
    const sh = await getProvince(countryId);
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_cities = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {provinceId} = req.body
    const sh = await getCity(provinceId);
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_surburbs = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {cityId} = req.body
    const sh = await getSuburb(cityId);
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_areas = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {suburbId} = req.body
    const sh = await getArea(suburbId);
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_banks = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await getBank();
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_sourceOfFunds = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await getSourceOfFund();
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);

export const getRemitPro_purposeOfFunds = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const sh = await getPurposeOfFund();
    if (sh.response_message == 'success') {
      sendSuccess({ res, data: sh.response_data });
    } else {
      sendError({ res });
    }
  }
);