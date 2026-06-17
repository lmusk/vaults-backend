import { ITransferlimit, TransferLimit } from '../models';

export const get = async () => {
  return await TransferLimit.find()
};


export const create = async (params: ITransferlimit) => {
  try {
    await TransferLimit.create(params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const edit = async (params: any) => {
  try {
    await TransferLimit.findByIdAndUpdate(params._id, params);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};

export const deleteTransferLimit = async (_id: string) => {
  try {
    await TransferLimit.findByIdAndDelete(_id);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
};