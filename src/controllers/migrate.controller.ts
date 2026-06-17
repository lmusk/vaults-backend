import catchAsync from '../utils/catchasync';
import {
  migratePermission,
  migrateUsers,
  migrateSidebars,
  migrateCurrencies,
  migratePermissionPlayer,
  migrateVAccounts,
} from '../services/migration.service';
import { Request, Response } from '../types';
import { sendSuccess } from '../utils';

export const init = catchAsync(
  async (req: Request, res: Response): Promise<void> => {
    await migratePermission();
    await migratePermissionPlayer();
    await migrateUsers();
    await migrateSidebars();
    await migrateCurrencies();
    await migrateVAccounts();
    sendSuccess({ res, message: 'success' });
  }
);
