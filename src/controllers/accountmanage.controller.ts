import { Request, Response } from '../types';
import catchAsync from '../utils/catchasync';
import {
  deleteStatement,
  getStatementByPaginate,
  createStatement,
  updateStatement,
  export_statement,
  createImportStatement,
  getStatementLedgerByPaginate,
  export_statementLedger,
  totalStatementLedger,
  createImportClientStatement,
  export_statement_client,
  updateStatementClient,
  getStatementClientByPaginate,
  getFlaggedStatementClient,
  // createMasterLedger,
  createImportMaterStatement
} from '../services/accountmanage.service';
import { sendError, sendSuccess } from '../utils';
import { createCrossBorderBank, deleteCrossBorderbank, exportCrossBorderBank, getCrossBorderBankByPaginate, getCrossBorderbankList, updateCrossBorderbank } from '../services/cross_border_bank.service';
import { createAccountstpobo, deleteAccountstpobo, exportAccountstpobo, getAccountstpoboByPaginate, updateAccountstpobo, uplaodAccountstpobo } from '../services/accountstatement_pobo.service';
import { createAccountstFlaggedTrx, deleteAccountstFlaggedTrx, exportAccountstFlaggedTrx, getStatementFlaggedTrxByPaginate, updateAccountstFlaggedTrx } from '../services/accountstatement_flagged_trx.service';
import { createAccountstMasterOfflineDebitTrx, deleteAccountstMasterOfflineDebitTrx, exportAccountstMasterOfflineDebitTrx, getStatementMasterOfflineDebitTrxByPaginate, updateAccountstMasterOfflineDebitTrx } from '../services/accountstatement_masteroffline_debittrx.service';
import { createAccountstMasterOfflineCreditTrx, deleteAccountstMasterOfflineCreditTrx, exportAccountstMasterOfflineCreditTrx, getStatementMasterOfflineCreditTrxByPaginate, updateAccountstMasterOfflineCreditTrx } from '../services/accountstatement_masteroffline_credittrx.service';
import { clearService, exportAccountstBalancehistory, getStatementBalancehistoryByPaginate, migsetService, updateAccountBalanceManual } from '../services/accountstatement_balancehistory.service';
import { changeStatementFlaggedMark, createClientLedgerTRX, createMasterStatement, deleteClientLedgerTRX, deleteMasterStatement, exportStatementMaster, exportStatementMasterWithQuery, getStatementMasterByPaginate, getStatementMasterDashboardByPaginate, getWalletbalancebyvaaccountid, ProcessMasterStatement, updateClientLedgerTRX, updateMasterStatement, updateMasterStatementInvoiceFile } from '../services/accountstatement_master.service';
import { exportAccountClientLedgerBalancehistory, exportAccountClientLedgerCommission, getStatementClientLedgerByPaginate, getStatementClientLedgerCommissionByPaginate } from '../services/accountstatement_clientledger.service';
import { randomUUID } from 'crypto';
import { AccountstatementMaster, TypeOfTrx, VaultsVA, AccountstatementFlaggedTRX } from '../models';
import httpStatus from 'http-status/lib';
import { objectId } from '../utils/library';

export const exportStatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await export_statement(req.body.type);
    sendSuccess({ res, data });
  }
);

export const get_statement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementByPaginate(pagination, query);
    sendSuccess({ res, data });
  }
);

export const export_statement_ledger = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await export_statementLedger(req.body.type, req.user);
    sendSuccess({ res, data });
  }
);

export const total_statement_ledger = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await totalStatementLedger(req.user);
    sendSuccess({ res, data });
  }
);

export const get_statement_ledger = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementLedgerByPaginate(pagination, query, req.user);
    sendSuccess({ res, data });
  }
);

export const create_statement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, userid: user._id };

    const result = await createStatement(createParams, res);
    if (result) {
      // await createMasterLedger({accountst_id: result._id})
      const data = await getStatementByPaginate(pagination);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const import_statement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    let index = 0;

    const { bankDetail, openingBalance, ledgerBalance, availableBalance, tableData, org_userid, bank_id } = params

    for (const eachParam of tableData) {
      if (isDateValid(eachParam['Date'])) {
        const { uetrReference, clientVANumber, statementType } = parse_statement_data(eachParam['Transaction Description 2'] || '')
        const createParams = {
          bankDetail,
          // openingBalance,
          // ledgerBalance,
          // availableBalance,
          date: new Date(eachParam['Date']),
          valueDate: new Date(eachParam['Value Date']),
          trxDesp1: eachParam['Transaction Description 1'] || 'TRANSFER',
          trxDesp2: eachParam['Transaction Description 2'] || '',
          credit: eachParam['Credit'] || 0,
          debit: eachParam['Debit'] || 0,
          runningBalance: eachParam['Running Balance'] || 0,
          userid: user._id,
          uetrReference, clientVANumber, statementType,
          // org_userid,
          // bank_id
        };
        const result = await createImportStatement(createParams, res);
        if (result) {
          index++;
          // await createMasterLedger({accountst_id: result._id})
        }
        if (clientVANumber && clientVANumber.length) {
          await createImportClientStatement(createParams)
        }
      }
    };

    const data = await getStatementByPaginate(pagination);
    sendSuccess({ res, data });

  }
);

export const import_masterStatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination, query } = req.body;
    const user = req.user;
    let index = 0;

    const { tableData } = params

    for (const eachParam of tableData) {
      if (isDateValid(eachParam['Date'])) {
        let { typeof_transaction, transaction_reference, customer_reference, customer_uetr, remitting_party_name, amount, remarks, va_account_number, va_account_name, va_accountid }: any = await parse_masterstatement_data(eachParam['Transaction Description 2'] || '')

        let tftitem = await TypeOfTrx.findOne({ typeoftransaction: typeof_transaction })
        if (typeof_transaction == 'CHARGES ITT') {
          const item: any = await AccountstatementMaster.findOne({ transaction_reference })
          if (item) {
            va_account_number = item.va_account_number
            va_accountid = item.va_accountid
            remitting_party_name = item.remitting_party_name
          }
        }

        const createParams: any = {
          order_id: Math.random() * (1000000 - 100000) + 100000,
          date: new Date(eachParam['Date']),
          valueDate: new Date(eachParam['Value Date']),
          typeof_transaction: typeof_transaction,
          transaction_reference: transaction_reference,
          customer_reference: customer_reference,
          customer_uetr: customer_uetr,
          remitting_party_name: remitting_party_name,
          remarks: remarks,
          va_account_number: va_account_number,
          amount: Number(amount),
          trxDesp1: eachParam['Transaction Description 1'] || 'TRANSFER',
          trxDesp2: eachParam['Transaction Description 2'] || '',
          credit: eachParam['Credit'] || 0,
          debit: eachParam['Debit'] || 0,
          runningBalance: eachParam['Running Balance'] || 0,
          transactionId: randomUUID(),
          // // availableBalance,
          userid: user._id,
          va_accountid: va_accountid,
          // uetrReference, clientVANumber, statementType,
          // org_userid,
          // bank_id
        };
        if (tftitem) {
          createParams.typeof_transactionid = tftitem.id
        } else {
          continue;
        }
        const result = await createImportMaterStatement(createParams, res);
        if (result) {
          index++;
          // await createMasterLedger({accountst_id: result._id})
        }
        // if (clientVANumber && clientVANumber.length) {
        //   await createImportClientStatement(createParams)
        // }
      }
    };

    const data = await getStatementMasterByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const update_statement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateStatement(params);
    if (result) {
      const data = await getStatementByPaginate(pagination);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const delete_statement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteStatement(_id);
    if (dh) {
      const data = await getStatementByPaginate(pagination);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const parse_statement_data = (description: string) => {
  let uetrReference = "", clientVANumber = "", statementType = ""
  try {
    if (description.includes("Ref:")) {
      uetrReference = description.split("Ref:")[1].split(" ")[0]
    }
    let types = ["CHARGES ITT", "ITT CHARGES", "OTT CHARGES", "REMITTANCE ITT", "REMITTANCE OTT"]
    for (const type of types) {
      if (description.includes(type)) {
        statementType = type
        break
      }
    }
    if (!isNaN(Number(description.slice(description.length - 8)))) {
      clientVANumber = description.split(" ")[description.split(" ").length - 1]
    }
    return { clientVANumber, uetrReference, statementType }
  } catch (error) {
    return { clientVANumber, uetrReference, statementType }
  }
}

export const parse_masterstatement_data = async (description: string) => {

  let va_accountid, typeof_transaction, transaction_reference, customer_reference, customer_uetr, remitting_party_name, amount, remarks, va_account_number, va_account_name = ''

  // let uetrReference = "", clientVANumber = "", statementType = ""
  // try {
  if (description.includes("Ref:")) {
    customer_uetr = description.split("Ref:")[1].split(" ")[0]
    let ba_ = description.split("UETR")[0].trim().split(" ")
    amount = ba_[ba_.length - 1]
  }
  let types = ["ITT CHARGES", "OTT CHARGES", "REMITTANCE ITT", "REMITTANCE OTT", "REVERSE CHARGES", "CHARGES ITT", "RET OTT", "TRANSFER", 'REVERSE OTT CHGS', "REVERSE OTT", "FEE AMEND", "RET ITT"]
  for (const type of types) {
    if (description.includes(type)) {
      typeof_transaction = type
      break
    }
  }
  if (typeof_transaction == 'REMITTANCE ITT' && description.includes("UETR")) {
    description = description.split("UETR")[0].trim()
  }

  let ct_rf_types_ = ["ITT CHARGES", "REMITTANCE ITT"]
  if (ct_rf_types_.indexOf(typeof_transaction) > -1) {
    customer_reference = description.split(typeof_transaction)[1].trim().split(" ")[1]
    amount = description.split(" ")[description.split(" ").length - 2].trim()
  }
  transaction_reference = typeof_transaction ? description.split(typeof_transaction)[1].trim().split(" ")[0] : ''
  if (!isNaN(Number(description.slice(description.length - 8)))) {
    va_account_number = description.split(" ")[description.split(" ").length - 1]
  }

  if ((typeof_transaction == 'REMITTANCE ITT' && va_account_number) || (typeof_transaction == 'RET ITT' && va_account_number)) {
    let rpn = description.trim().split(va_account_number)[1].trim().split(" ")
    remitting_party_name = rpn.splice(0, rpn.length - 2).join(" ")
    remarks = description.split(remitting_party_name)[0].split(customer_reference)[1].trim()
  }
  if (typeof_transaction == 'ITT CHARGES') {
    remarks = description.split(va_account_number)[0].split(customer_reference)[1].trim()
  }

  if (typeof_transaction == 'OTT CHARGES' || typeof_transaction == 'REMITTANCE OTT') {
    let rk = description.split(typeof_transaction)[1].split('UETR')[0].trim().split(" ")
    remarks = rk.splice(2, rk.length).join(" ")
  }

  if (va_account_number && va_account_number.length) {
    const d = await VaultsVA.findOne({ accountNumber: va_account_number })
    if (d) {
      va_account_name = d.name
      va_accountid = d._id
    }
  }

  return { va_accountid, typeof_transaction, transaction_reference, customer_reference, customer_uetr, remitting_party_name, amount, remarks, va_account_number, va_account_name }
}

function parse_masterstatement_data__(description: string) {

  let typeof_transaction, transaction_reference, customer_reference, customer_uetr, remitting_party_name, amount, remarks, va_account_number, va_account_name = ''
  // let uetrReference = "", clientVANumber = "", statementType = ""
  // try {
  if (description.includes("Ref:")) {
    customer_uetr = description.split("Ref:")[1].split(" ")[0]
    let ba_ = description.split("UETR")[0].trim().split(" ")
    amount = ba_[ba_.length - 1]
  }
  let types = ["ITT CHARGES", "OTT CHARGES", "REMITTANCE ITT", "REMITTANCE OTT", "REVERSE CHARGES", "CHARGES ITT"]
  for (const type of types) {
    if (description.includes(type)) {
      typeof_transaction = type
      break
    }
  }

  let ct_rf_types_ = ["ITT CHARGES", "REMITTANCE ITT"]
  if (ct_rf_types_.indexOf(typeof_transaction) > -1) {
    customer_reference = description.split(typeof_transaction)[1].trim().split(" ")[1]
    amount = description.split(" ")[description.split(" ").length - 2].trim()
  }

  transaction_reference = description.split(typeof_transaction)[1].trim().split(" ")[0]

  if (!isNaN(Number(description.slice(description.length - 8)))) {
    va_account_number = description.split(" ")[description.split(" ").length - 1]
  }

  if (typeof_transaction == 'REMITTANCE ITT') {
    let rpn = description.trim().split(va_account_number)[1].trim().split(" ")
    remitting_party_name = rpn.splice(0, rpn.length - 2).join(" ")
    remarks = description.split(remitting_party_name)[0].split(customer_reference)[1].trim()
  }
  if (typeof_transaction == 'ITT CHARGES') {
    remarks = description.split(va_account_number)[0].split(customer_reference)[1].trim()
  }

  if (typeof_transaction == 'OTT CHARGES' || typeof_transaction == 'REMITTANCE OTT') {
    let rk = description.split(typeof_transaction)[1].split('UETR')[0].trim().split(" ")
    remarks = rk.splice(2, rk.length).join(" ")
  }

  if (va_account_number && va_account_number.length) {
    // const d = await VaultsVA.findOne({ account_number: va_account_number })
    // if (d) {
    //   va_account_name = d.name 
    // }
  }

  return { typeof_transaction, transaction_reference, customer_reference, customer_uetr, remitting_party_name, amount, remarks, va_account_number, va_account_name }
}

// let dept_ = "ITT CHARGES 0307IT0181279 0471401305FF B2C2 OVERSEAS LTD  DIGI ASIA BIOS PT                   USD 490 98124001"
// let dept_ = "REMITTANCE ITT 0307IT0179147 FTS2410064880600 ZION SOFTWARE TESTTRANSACTION INSTRUCTED AMT USD 100 98124001 ZION SOFTWARE UAB USD 100 98124001"
// let dept_ = 'REMITTANCE OTT 0307OT0565337 REF5514 ZAND IBANERA PTE LTD 2299 REF5514 ZAND/AE670960000568010 000002/ZION SO IBANERA PTE LTD                     USD 100   UETR Ref:af802102-ad72-4b54-966e-5ec154d428e5'
// let dept_ = "CHARGES ITT 0307IT0176892"


export const isDateValid = (dateStr: string): boolean => {
  if (dateStr && dateStr.length > 10) {
    const date = new Date(dateStr);
    return !isNaN(date.getTime());
  } else {
    return false
  }
};

export const get_cross_border_bank_list = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getCrossBorderbankList();
    sendSuccess({ res, data });
  }
);

export const get_cross_border_bank = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getCrossBorderBankByPaginate(pagination, query);
    sendSuccess({ res, data });
  }
);

export const create_cross_border_bank = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, userid: user._id };

    const result = await createCrossBorderBank(createParams);
    if (result) {
      const data = await getCrossBorderBankByPaginate(pagination);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const update_cross_border_bank = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateCrossBorderbank(params);
    if (result) {
      const data = await getCrossBorderBankByPaginate(pagination);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const delete_cross_border_bank = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteCrossBorderbank(_id);
    if (dh) {
      const data = await getCrossBorderBankByPaginate(pagination);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const export_cross_border_bank = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportCrossBorderBank(req.body.type);
    sendSuccess({ res, data });
  }
);

export const getStatement_pobo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getAccountstpoboByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const createStatement_pobo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, request_user: user._id };

    const result = await createAccountstpobo(createParams);
    if (result) {
      const data = await getAccountstpoboByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updateStatement_pobo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateAccountstpobo(params);
    if (result) {
      const data = await getAccountstpoboByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteStatement_pobo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteAccountstpobo(_id);
    if (dh) {
      const data = await getAccountstpoboByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const exportStatement_pobo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportAccountstpobo(req.body.type);
    sendSuccess({ res, data });
  }
);

export const upload_statement_pobo = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { modelKeyName, id } = req.body
    const image = req.files.file
    const data: any = await uplaodAccountstpobo({ modelKeyName, id, image });
    if (data) {
      sendSuccess({ res, });
    } else {
      sendError({ res });
    }
  }
);

export const exportStatement_client = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await export_statement_client(req.body.type);
    sendSuccess({ res, data });
  }
);

export const getStatement_client = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementClientByPaginate(pagination, query);
    sendSuccess({ res, data });
  }
);

export const getFlaggedstatement_client = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getFlaggedStatementClient();
    sendSuccess({ res, data });
  }
);

export const updateStatement_client = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination, query } = req.body;
    const result = await updateStatementClient(params);
    if (result) {
      const data = await getStatementClientByPaginate(pagination, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const getFlagged_transactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementFlaggedTrxByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const createFlagged_transactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, request_user: user._id };

    const result = await createAccountstFlaggedTrx(createParams);
    if (result) {
      const data = await getStatementFlaggedTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updateFlagged_transactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateAccountstFlaggedTrx(params);
    if (result) {
      const data = await getStatementFlaggedTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteFlagged_transactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteAccountstFlaggedTrx(_id);
    if (dh) {
      const data = await getStatementFlaggedTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const exportFlagged_transactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportAccountstFlaggedTrx(req.body.type);
    sendSuccess({ res, data });
  }
);

export const getMasterOfflineDebitTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementMasterOfflineDebitTrxByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const createMasterOfflineDebitTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, request_user: user._id };

    const result = await createAccountstMasterOfflineDebitTrx(createParams);
    if (result) {
      const data = await getStatementMasterOfflineDebitTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updateMasterOfflineDebitTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateAccountstMasterOfflineDebitTrx(params);
    if (result) {
      const data = await getStatementMasterOfflineDebitTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteMasterOfflineDebitTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteAccountstMasterOfflineDebitTrx(_id);
    if (dh) {
      const data = await getStatementMasterOfflineDebitTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const exportMasterOfflineDebitTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportAccountstMasterOfflineDebitTrx(req.body.type);
    sendSuccess({ res, data });
  }
);


export const getMasterOfflineCreditTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementMasterOfflineCreditTrxByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const createMasterOfflineCreditTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;

    const user = req.user;
    const createParams = { ...params, request_user: user._id };

    const result = await createAccountstMasterOfflineCreditTrx(createParams);
    if (result) {
      const data = await getStatementMasterOfflineCreditTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const updateMasterOfflineCreditTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination } = req.body;
    const result = await updateAccountstMasterOfflineCreditTrx(params);
    if (result) {
      const data = await getStatementMasterOfflineCreditTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const deleteMasterOfflineCreditTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id } = req.body;
    const dh = await deleteAccountstMasterOfflineCreditTrx(_id);
    if (dh) {
      const data = await getStatementMasterOfflineCreditTrxByPaginate(pagination, req.user);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const exportMasterOfflineCreditTransactions = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportAccountstMasterOfflineCreditTrx(req.body.type);
    sendSuccess({ res, data });
  }
);

export const getbalancehistory = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementBalancehistoryByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const updateAccountbalance = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { _id, accountbalance } = req.body;
    console.log(req.body, 'req.body')
    return
    const data = await updateAccountBalanceManual(_id, accountbalance);
    sendSuccess({ res, data });
  }
);

export const exportbalancehistory = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportAccountstBalancehistory(req.body.type, req.body.timezone);
    sendSuccess({ res, data });
  }
);

export const getMasterStatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementMasterByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const changeFlaggedMark = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { masterId, reason } = req.body;
    const data = await changeStatementFlaggedMark(masterId, reason)
    !data ? sendError({ res }) : sendSuccess({ res, data });
  }
);

export const getMasterStatementDashboard = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query } = req.body;
    const data = await getStatementMasterDashboardByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const exportMasterStatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await exportStatementMaster(req.body.type, req.user, req.body.timezone);
    sendSuccess({ res, data });
  }
);

// To sort with fromDate and endDate
export const exportMasterStatementWithQuery = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, query } = req.body;
    const data = await exportStatementMasterWithQuery(type, query, req.user);
    if (data) {
      sendSuccess({ res, data });
    } else {
      sendError({ res, code: 200 });
    }
  }
);

export const update_MasterStatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination, query } = req.body;
    const result = await updateMasterStatement(params);
    if (result) {
      if (result.isupdated) await updateClientLedgerTRX(result._id, params, result.processedstatus)
      const data = await getStatementMasterByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const update_MasterStatementInvoiceFile = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { master_id } = req.body;
    if (req.files.length == 0) {
      sendError({
        res,
        message: "Invoice Uploading Failed.",
        code: httpStatus.OK
      });
      return
    }
    const result = await updateMasterStatementInvoiceFile(master_id, req.files[0].filename);
    if (result) {
      sendSuccess({ res, data: result });
    } else {
      sendError({ res });
    }
  }
);


export const create_Masterstatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { params, pagination, query } = req.body;
    const user = req.user;
    const createParams = { ...params, userid: user._id, transactionId: randomUUID() };
    const result = await createMasterStatement(createParams);
    if (result) {
      await createClientLedgerTRX(result._id)
      const data = await getStatementMasterByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res, message: "The same Transactionn Desscription 2 is already exists." });
    }
  }
);

export const create_Masterstatement_with_payment = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    if (req.files.length == 0) {
      sendError({
        res,
        message: "Creating Failed.",
        code: httpStatus.OK
      });
      return
    }
    const typeOfTransaction = await TypeOfTrx.findOne({ typeoftransaction: 'REMITTANCE OTT' })
    const user = req.user;
    req.body.typeof_transactionid = typeOfTransaction._id
    req.body.userid = user._id
    req.body.transactionId = randomUUID()
    req.body.invoice_filename = req.files[0].filename
    const result = await createMasterStatement(req.body);
    if (result) {
      const result1 = await createClientLedgerTRX(result._id)
      if (result1) sendSuccess({ res, data: 'success', message: 'successfully created.' })
    } else {
      sendSuccess({ res, data: 'failure', message: 'The same Transactionn Desscription 2 is already exists.' });
    }
  }
);

export const create_Masterstatement_with_owntocustomer = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    if (req.files.length == 0) {
      sendError({
        res,
        message: "Creating Failed.",
        code: httpStatus.OK
      });
      return
    }
    const typeOfTransaction = await TypeOfTrx.findOne({ typeoftransaction: 'REMITTANCE OTT' })
    const typeOfTransaction1 = await TypeOfTrx.findOne({ typeoftransaction: 'REMITTANCE ITT' })
    const fromAccount = await VaultsVA.findById(req.body.va_accountid)
    const toAccount = await VaultsVA.findById(req.body.to_accountid)
    const user = req.user;
    const { remitting_party_name1, va_accountid, to_accountid, trxDesp2 } = req.body
    delete req.body.remitting_party_name1
    req.body.typeof_transactionid = typeOfTransaction._id
    req.body.userid = user._id
    req.body.transactionId = randomUUID()
    req.body.invoice_filename = req.files[0].filename
    req.body.trxDesp2 = trxDesp2 + fromAccount.accountNumber + ' - ' + remitting_party_name1 + ' TO ' + toAccount.accountNumber + ' - ' + req.body.remitting_party_name
    const forOTT = await createMasterStatement(req.body);
    req.body.credit = req.body.debit
    req.body.debit = 0
    req.body.typeof_transactionid = typeOfTransaction1._id
    req.body.transactionId = randomUUID()
    req.body.trxDesp2 = req.body.trxDesp2 + " -*"
    // req.body.trxDesp2 = trxDesp2 + toAccount.accountNumber + ' - ' + req.body.remitting_party_name + ' TO ' + fromAccount.accountNumber + remitting_party_name1
    req.body.remitting_party_name = remitting_party_name1
    req.body.va_accountid = to_accountid
    req.body.to_accountid = va_accountid
    const forITT = await createMasterStatement(req.body);
    if (forOTT && forITT) {
      const result1 = await createClientLedgerTRX(forOTT._id)
      const result2 = await createClientLedgerTRX(forITT._id)
      if (result1 && result2) sendSuccess({ res, data: 'success', message: 'successfully created.' })
      else sendSuccess({ res, data: 'failure', message: 'creating failure' });
    } else {
      sendSuccess({ res, data: 'failure', message: 'The same Transactionn Desscription 2 is already exists.' });
    }
  }
);

export const create_Masterstatement_with_stablecoin = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const typeOfTransaction = await TypeOfTrx.findOne({ typeoftransaction: 'REMITTANCE OTT' })
    const user = req.user;
    req.body.typeof_transactionid = typeOfTransaction._id
    req.body.userid = user._id
    req.body.transactionId = randomUUID()
    const result = await createMasterStatement(req.body);
    if (result) {
      const result1 = await createClientLedgerTRX(result._id)
      if (result1) sendSuccess({ res, data: 'success', message: 'successfully created.' })
      else sendError({ res, message: "creating failure" });
    } else {
      sendError({ res, message: "The same Transactionn Desscription 2 is already exists." });
    }
  }
);

export const create_Masterstatement_with_vatova = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { forFromAccount, forToAccount } = req.body
    const typeOfTransaction = await TypeOfTrx.findOne({ typeoftransaction: 'REMITTANCE OTT' })
    const typeOfTransaction1 = await TypeOfTrx.findOne({ typeoftransaction: 'REMITTANCE ITT' })
    const user = req.user;
    forFromAccount.typeof_transactionid = typeOfTransaction._id
    forFromAccount.userid = user._id
    forFromAccount.transactionId = randomUUID()
    const forOTT = await createMasterStatement(forFromAccount);
    forToAccount.typeof_transactionid = typeOfTransaction1._id
    forToAccount.userid = user._id
    forToAccount.transactionId = randomUUID()
    const forITT = await createMasterStatement(forToAccount);
    if (forOTT && forITT) {
      const result1 = await createClientLedgerTRX(forOTT._id)
      const result2 = await createClientLedgerTRX(forITT._id)
      if (result1 && result2) sendSuccess({ res, data: 'success', message: 'successfully created.' })
      else sendError({ res, message: "creating failure" });
    } else {
      sendError({ res, message: "The same Transactionn Desscription 2 is already exists." });
    }
  }
);

export const delete_MasterStatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, _id, query } = req.body;
    const dd = await deleteMasterStatement(_id);
    const dh = await deleteClientLedgerTRX(_id);
    if (dh) {
      const data = await getStatementMasterByPaginate(pagination, req.user, query);
      sendSuccess({ res, data });
    } else {
      sendError({ res });
    }
  }
);

export const process_Masterstatement = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { billing_id, master_id, feetype, nocommission, float, fixed } = req.body;
    const dh = await ProcessMasterStatement({ billing_id, master_id, user: req.user, nocommission, feetype, float, fixed });
    if (dh) {
      sendSuccess({ res, data: "ok" });
    } else {
      sendError({ res });
    }
  }
);


export const getStatement_ClientLedger = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query, status } = req.body;
    const data = await getStatementClientLedgerByPaginate(pagination, req.user, query, status);
    sendSuccess({ res, data });
  }
);

export const getStatement_ClientLedger_Commission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { pagination, query, status } = req.body;
    const data = await getStatementClientLedgerCommissionByPaginate(pagination, req.user, query);
    sendSuccess({ res, data });
  }
);

export const exportStatement_ClientLedger = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { type, query, timezone } = req.body;
    const data = await exportAccountClientLedgerBalancehistory(type, req.user, query, timezone);
    sendSuccess({ res, data });
  }
);

export const exportStatement_ClientLedger_Commission = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const { va_id, dateFrom, dateTo, timezone, type } = req.body;
    const data = await exportAccountClientLedgerCommission(va_id, dateFrom, dateTo, timezone, type, req.user);
    sendSuccess({ res, data });
  }
);

export const clear = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await clearService();
    sendSuccess({ res, data });
  }
);

export const migset = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await migsetService();
    sendSuccess({ res, data });
  }
);

export const getWalletbalance_byvaaccountid = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const data = await getWalletbalancebyvaaccountid(req.body.va_accountid);
    sendSuccess({ res, data });
  }
);
