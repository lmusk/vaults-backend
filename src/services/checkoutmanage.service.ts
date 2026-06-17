import { Types } from 'mongoose';
import { PagenationProps, Pagination } from 'index';
import { Checkout, ICheckout } from '../models';
import { WalletStatus } from '../config/status';

export const getAll = async (): Promise<Pagination<ICheckout>[]> => {
  return await Checkout.find();
};

export const getchartdata = async ({ startDate, endDate }: { startDate: string, endDate: string }) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  let day = (end.valueOf() - start.valueOf()) / 1000 / 3600 / 24

  let bardata: any = {
    categories: [],
    series: [],
    amtseries: []
  }

  if (day <= 1) {
    let ts = new Date(start.valueOf() + 0 * 1000 * 3600);
    let te = new Date(start.valueOf() + ((23 + 1) * 1000 * 3600));
    const trxs = await Checkout.find({
      createdAt: { $gte: ts, $lte: te },
      // status: WalletStatus.COMPLETED
    })
    for (let i = 0; i < 24; i++) {
      bardata.categories.push(`${i + 1} hour`)
      let s = new Date(start.valueOf() + i * 1000 * 3600);
      let e = new Date(start.valueOf() + ((i + 1) * 1000 * 3600));
      const hourtrxs = trxs.filter(obj => new Date(obj.createdAt) >= s && e > new Date(obj.createdAt))
      bardata.series.push(hourtrxs.length)
      let houramt = 0
      for (let j in hourtrxs) {
        houramt += hourtrxs[j].amount
      }
      bardata.amtseries.push(parseInt(String(houramt)))

    }
  } else {
    let ts = new Date(start.valueOf() + 0 * 1000 * 3600);
    let te = new Date(start.valueOf() + ((day + 1) * 1000 * 3600 * 24));

    const trxs = await Checkout.find({
      createdAt: { $gte: ts, $lte: te },
      // status: WalletStatus.COMPLETED
    })
    for (let i = 0; i < day; i++) {
      bardata.categories.push(`${i + 1} day`)
      let s = new Date(start.valueOf() + i * 1000 * 3600 * 24);
      let e = new Date(start.valueOf() + ((i + 1) * 1000 * 3600 * 24));
      const hourtrxs = trxs.filter(obj => new Date(obj.createdAt) >= s && e > new Date(obj.createdAt))
      bardata.series.push(hourtrxs.length)
      let houramt = 0
      for (let j in hourtrxs) {
        houramt += hourtrxs[j].amount
      }
      bardata.amtseries.push(parseInt(String(houramt)))

    }
  }

  let piedata: any = {
    COMPLETED: 0,
    CREATED: 0,
    EXPIRED: 0,
    PENDING: 0
  }
  let rdata = await Checkout.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lte: end },
      }
    },
    {
      $group: {
        _id: "$status",
        amount: {
          $sum: "$amount",
        },
        count: {
          $sum: 1,
        }
      }
    }
  ])

  for (let i in rdata) {
    piedata[rdata[i]._id] = rdata[i].count
  }

  return { bar: bardata, pie: piedata }
}

export const create = async (
  params: Partial<ICheckout>
): Promise<ICheckout> => {
  return await Checkout.create(params);
};

export const updateOne = (
  params: Partial<ICheckout>
): Promise<ICheckout> => {
  return Checkout.findByIdAndUpdate(params._id, params, { new: true });
};

export const deleteOne = (params: Partial<ICheckout>): Promise<any> => {
  return Checkout.findByIdAndDelete(params._id);
};

export const get = async (checkout_id: string): Promise<ICheckout[]> => {
  return await Checkout.find({ checkout_id: checkout_id });

};

export const getWalletCheckouts = async (wallet_id: string): Promise<ICheckout[]> => {
  return await Checkout.find({ wallet_id: wallet_id });

};