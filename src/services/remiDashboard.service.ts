import { isSuperAdmin } from '../utils/library';

import { IUser, Payouttrx, PayService } from '../models';

// payouttrx: amountTransferred
// payService: currencyType
//join by from payouttrx merchantClientID to payservice MerchantID
//result currency type: amountTransferred

export const getTotalData_s = async (
    queryDate?: { start: string, end: string }
) => {
    let fromDate;
    let toDate;

    if (queryDate) {
        fromDate = new Date(queryDate.start);
        fromDate.setUTCDate(fromDate.getUTCDate() - 10);
        fromDate.setUTCHours(0, 0, 0, 0);

        if (queryDate.end) toDate = new Date(queryDate.end);
        else toDate = new Date(queryDate.start);
        toDate.setUTCDate(toDate.getUTCDate() + 1);
    }
    else {//finding data that is before 10 days.
        fromDate = new Date();
        fromDate.setUTCDate(fromDate.getUTCDate() - 10);
        fromDate.setUTCHours(0, 0, 0, 0);
        toDate = new Date();
        toDate.setUTCDate(toDate.getUTCDate() + 1);
    }
    const result = await PayService.aggregate([
        {
            $lookup: {
                from: 'payouttrxes',
                localField: 'MerchantID',
                foreignField: 'merchantClientID',
                as: 'payoutTrx'
            }
        },
        {
            $unwind: '$payoutTrx'
        },
        {
            $match: {
                'payoutTrx.createdAt': {
                    $gte: fromDate,
                    $lt: toDate
                }
            }
        },
        {
            $group: {
                _id: '$currencyType',
                totalAmount: { $sum: '$payoutTrx.amountTransferred' }
            }
        },
        {
            $project: {
                currencyType: '$_id',
                totalAmount: 1,
                _id: 0
            }
        }
    ])
    
    return result;
};
