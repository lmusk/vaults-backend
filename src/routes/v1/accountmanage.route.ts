import express from 'express';
import {
  get_statement,
  delete_statement,
  update_statement,
  create_statement,
  exportStatement,
  import_statement,
  get_statement_ledger,
  export_statement_ledger,
  get_cross_border_bank,
  create_cross_border_bank,
  update_cross_border_bank,
  delete_cross_border_bank,
  export_cross_border_bank,
  get_cross_border_bank_list,
  getStatement_pobo,
  createStatement_pobo,
  updateStatement_pobo,
  deleteStatement_pobo,
  exportStatement_pobo,
  upload_statement_pobo,
  total_statement_ledger,
  getStatement_client,
  exportStatement_client,
  updateStatement_client,
  getFlaggedstatement_client,
  getFlagged_transactions,
  createFlagged_transactions,
  updateFlagged_transactions,
  deleteFlagged_transactions,
  exportFlagged_transactions,
  getMasterOfflineDebitTransactions,
  createMasterOfflineDebitTransactions,
  updateMasterOfflineDebitTransactions,
  deleteMasterOfflineDebitTransactions,
  exportMasterOfflineDebitTransactions,
  getMasterOfflineCreditTransactions,
  createMasterOfflineCreditTransactions,
  updateMasterOfflineCreditTransactions,
  deleteMasterOfflineCreditTransactions,
  exportMasterOfflineCreditTransactions,
  getbalancehistory,
  exportbalancehistory,
  getMasterStatement,
  exportMasterStatement,
  import_masterStatement,
  delete_MasterStatement,
  update_MasterStatement,
  process_Masterstatement,
  exportStatement_ClientLedger,
  getStatement_ClientLedger,
  create_Masterstatement,
  clear,
  migset,
  getWalletbalance_byvaaccountid,
  exportMasterStatementWithQuery,
  create_Masterstatement_with_payment,
  create_Masterstatement_with_stablecoin,
  create_Masterstatement_with_vatova,
  create_Masterstatement_with_owntocustomer,
  getMasterStatementDashboard,
  updateAccountbalance,
  getStatement_ClientLedger_Commission,
  exportStatement_ClientLedger_Commission,
  changeFlaggedMark,
  update_MasterStatementInvoiceFile
} from '../../controllers/accountmanage.controller';
import { verifyUser } from '../../middlewares/auth';
import { imageMulti } from '../../utils/library';
import multer from 'multer';
import { payeeUploading, storage } from '../../middlewares/upload';

const route = express.Router();

route.post('/getStatement', verifyUser, get_statement);
route.post('/createStatement', verifyUser, create_statement);
route.post('/updateStatement', verifyUser, update_statement);
route.post('/deleteStatement', verifyUser, delete_statement);
route.post('/exportStatement', verifyUser, exportStatement);
route.post('/importStatement', verifyUser, import_statement);
route.post('/importMasterStatement', verifyUser, import_masterStatement);
route.post('/getStatementLedger', verifyUser, get_statement_ledger);
route.post('/exportStatementLedger', verifyUser, export_statement_ledger);
route.post('/total_statement_ledger', verifyUser, total_statement_ledger);

route.post('/get_cross_border_bank', verifyUser, get_cross_border_bank);
route.post('/create_cross_border_bank', verifyUser, create_cross_border_bank);
route.post('/update_cross_border_bank', verifyUser, update_cross_border_bank);
route.post('/delete_cross_border_bank', verifyUser, delete_cross_border_bank);
route.post('/export_cross_border_bank', verifyUser, export_cross_border_bank);
route.post('/get_cross_border_bank_list', verifyUser, get_cross_border_bank_list);

route.post('/getStatement_pobo', verifyUser, getStatement_pobo);
route.post('/createStatement_pobo', verifyUser, createStatement_pobo);
route.post('/updateStatement_pobo', verifyUser, updateStatement_pobo);
route.post('/deleteStatement_pobo', verifyUser, deleteStatement_pobo);
route.post('/exportStatement_pobo', verifyUser, exportStatement_pobo);
route.post('/upload_statement_pobo', verifyUser, multer({ storage }).any(), imageMulti, upload_statement_pobo);

route.post('/getStatementClient', verifyUser, getStatement_client);
route.post('/exportStatementClient', verifyUser, exportStatement_client);
route.post('/updateStatementClient', verifyUser, updateStatement_client);
route.post('/getFlaggedstatementClient', verifyUser, getFlaggedstatement_client);

route.post('/getFlaggedTransactions', verifyUser, getFlagged_transactions);
route.post('/createFlaggedTransactions', verifyUser, createFlagged_transactions);
route.post('/updateFlaggedTransactions', verifyUser, updateFlagged_transactions);
route.post('/deleteFlaggedTransactions', verifyUser, deleteFlagged_transactions);
route.post('/exportFlaggedTransactions', verifyUser, exportFlagged_transactions);

route.post('/getMasterOfflineDebitTrx', verifyUser, getMasterOfflineDebitTransactions);
route.post('/createMasterOfflineDebitTrx', verifyUser, createMasterOfflineDebitTransactions);
route.post('/updateMasterOfflineDebitTrx', verifyUser, updateMasterOfflineDebitTransactions);
route.post('/deleteMasterOfflineDebitTrx', verifyUser, deleteMasterOfflineDebitTransactions);
route.post('/exportMasterOfflineDebitTrx', verifyUser, exportMasterOfflineDebitTransactions);


route.post('/getMasterOfflineCreditTrx', verifyUser, getMasterOfflineCreditTransactions);
route.post('/createMasterOfflineCreditTrx', verifyUser, createMasterOfflineCreditTransactions);
route.post('/updateMasterOfflineCreditTrx', verifyUser, updateMasterOfflineCreditTransactions);
route.post('/deleteMasterOfflineCreditTrx', verifyUser, deleteMasterOfflineCreditTransactions);
route.post('/exportMasterOfflineCreditTrx', verifyUser, exportMasterOfflineCreditTransactions);

route.post('/getbalancehistory', verifyUser, getbalancehistory);
route.post('/updateAccountbalance', verifyUser, updateAccountbalance);
route.post('/exportbalancehistory', verifyUser, exportbalancehistory);

route.post('/createMasterStatement', verifyUser, create_Masterstatement);
route.post('/createMasterStatementWithPayment', verifyUser, payeeUploading, create_Masterstatement_with_payment);
route.post('/createMasterStatementWithOwntocustomer', verifyUser, payeeUploading, create_Masterstatement_with_owntocustomer);
route.post('/createMasterStatementWithStableCoin', verifyUser, create_Masterstatement_with_stablecoin);
route.post('/createMasterStatementWithVatova', verifyUser, create_Masterstatement_with_vatova);
route.post('/updateMasterStatement', verifyUser, update_MasterStatement);
route.post('/deleteMasterStatement', verifyUser, delete_MasterStatement);
route.post('/getMasterStatement', verifyUser, getMasterStatement);
route.post('/changeFlaggedMark', verifyUser, changeFlaggedMark);
route.post('/getMasterStatementDashboard', verifyUser, getMasterStatementDashboard);
route.post('/exportMasterStatement', verifyUser, exportMasterStatement);
route.post('/exportMasterStatementWithQuery', verifyUser, exportMasterStatementWithQuery);
route.post('/processMasterstatement', verifyUser, process_Masterstatement);

route.post('/getStatementClientLedger', verifyUser, getStatement_ClientLedger);
route.post('/getStatementClientLedgerCommission', verifyUser, getStatement_ClientLedger_Commission);
route.post('/exportStatementClientLedger', verifyUser, exportStatement_ClientLedger);
route.post('/exportStatementClientLedgerCommission', verifyUser, exportStatement_ClientLedger_Commission);
route.post('/getWalletbalance_byvaaccountid', verifyUser, getWalletbalance_byvaaccountid);
route.post('/update_masterstatement_invoicefile', verifyUser, payeeUploading, update_MasterStatementInvoiceFile);

route.get('/clear', clear);
route.get('/set', migset);

export default route;
