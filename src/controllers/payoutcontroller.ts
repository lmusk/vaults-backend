import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import { sendError, sendSuccess } from '../utils';
import {
  fundtransfer,
  fundtransferstatus,
  fundtransferwhitelisting,
  fundtransferwhitelistingteam,
  getbalance,
  getstatement
} from '../utils/payment';
import {
  export_remittance,
  getByPaginate,
  create
} from '../services/remittance.service';
import httpStatus from 'http-status';
import { Payouttrx } from '../models';

export const icepecallback = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    // if (req.body.referenceId) {
      await Payouttrx.findOneAndUpdate(
        {
          transactionID: req.body.decentroTxnId
        },
        {
          status: req.body.transactionStatus?.toUpperCase(),
          error: req.body.providerMessage
          // callbackTxnId: req.body.callbackTxnId,
          // originalCallbackTxnId: req.body.originalCallbackTxnId,
          // checkedAt: new Date(req.body.timestamp)
        }
      );
    // }
    //failed
    // {
    //   "status": "CB_S00000",
    //   "statusCode": 200
    // }
    // {
    //   4|api  |   attempt: 1,
    //   4|api  |   transactionStatus: 'success',
    //   4|api  |   referenceId: '6325778',
    //   4|api  |   decentroTxnId: 'BX20241108105418686967A6659',
    //   4|api  |   bankReferenceNumber: '431316843903',
    //   4|api  |   providerMessage: 'Txn successful'
    //   4|api  | }
    sendSuccess({ res, data: 'ok' });
  }
);

export const omniwarecallback = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    console.log(req.body);
    console.log('--------------omniwarecallback ');
    const { merchant_reference_number, status, error_message } = req.body;
    await Payouttrx.findOneAndUpdate(
      {
        merchantRefNumber: merchant_reference_number
      },
      { status: status, error: error_message }
    );
    // {
    //   4|api      |   transaction_reference_number: 'IMPS914720241016060408820119',
    //   4|api      |   status: 'SUCCESS',
    //   4|api      |   error_message: '',
    //   4|api      |   bank_reference_number: '429006106774',
    //   4|api      |   merchant_reference_number: 'DOK2CAHRPX',
    //   4|api      |   transfer_date: '2024-10-16 06:04:08',
    //   4|api      |   transfer_amount: '16429.00',
    //   4|api      |   api_key: 'e25e30c2-78b2-4846-a3e9-b04867c917f5',
    //   4|api      |   hash: 'F01FB146AB72BAC6698B72FC9802272407FFA8612F5A7EF0FECE3DE11EB7D580313C4DF0AD208E879858FCD9F45E900984FA707C9F2637575F32C83E58225636'
    //   4|api      | }

    sendSuccess({ res, data: 'ok' });
  }
);

export const easylinkcallback = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    console.log(req.body);
    console.log('--------------easylinkcallback ');
    // const { merchant_reference_number, status, error_message } = req.body;
    // await Payouttrx.findOneAndUpdate(
    //   {
    //     merchantRefNumber: merchant_reference_number
    //   },
    //   { status: status, error: error_message }
    // );
    // {
    //   4|api      |   transaction_reference_number: 'IMPS914720241016060408820119',
    //   4|api      |   status: 'SUCCESS',
    //   4|api      |   error_message: '',
    //   4|api      |   bank_reference_number: '429006106774',
    //   4|api      |   merchant_reference_number: 'DOK2CAHRPX',
    //   4|api      |   transfer_date: '2024-10-16 06:04:08',
    //   4|api      |   transfer_amount: '16429.00',
    //   4|api      |   api_key: 'e25e30c2-78b2-4846-a3e9-b04867c917f5',
    //   4|api      |   hash: 'F01FB146AB72BAC6698B72FC9802272407FFA8612F5A7EF0FECE3DE11EB7D580313C4DF0AD208E879858FCD9F45E900984FA707C9F2637575F32C83E58225636'
    //   4|api      | }

    sendSuccess({ res, data: 'ok' });
  }
);

export const testfundtransfer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const {
      merchant_reference_number,
      amount,
      transfer_type,
      bank_name,
      account_name,
      ifsc_code,
      account_number
    } = req.body;
    // let rdata = await fundtransfer({
    //   merchant_reference_number,
    //   amount,
    //   transfer_type,
    //   bank_name,
    //   account_name,
    //   ifsc_code,
    //   account_number
    // });
    sendSuccess({ res, data: 'rdata' });
  }
);

export const testfundtransferstatus = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { merchant_reference_number } = req.body;
    let rdata = await fundtransferstatus({
      merchant_reference_number
    });
    sendSuccess({ res, data: rdata });
  }
);

export const testgetbalance = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let rdata = await getbalance();
    sendSuccess({ res, data: rdata });
  }
);

export const testfundtransferwhitelisting = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let rdata = await fundtransferwhitelisting();
    sendSuccess({ res, data: rdata });
  }
);

export const testfundtransferwhitelistingteam = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let rdata = await fundtransferwhitelistingteam();
    sendSuccess({ res, data: rdata });
  }
);

export const testgetstatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let rdata = await getstatement();
    sendSuccess({ res, data: rdata });
  }
);
export const getRemittance = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagenation, query } = req.body;
    const data = await getByPaginate(pagenation, req.user, query);
    if (!data) return sendError({ res, data: {}, message: 'Refused' });
    sendSuccess({ res, data });
  }
);
export const addRemittance = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    let rdata = await create(req.body.data);
    sendSuccess({ res, data: rdata });
  }
);

export const exportRemittance = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type } = req.body;
    const dh = await export_remittance(type, req.user);
    if (!dh) {
      sendError({
        res,
        code: httpStatus.INTERNAL_SERVER_ERROR
      });
    } else {
      sendSuccess({ res, message: 'Successfully deleted.', data: dh });
    }
  }
);
