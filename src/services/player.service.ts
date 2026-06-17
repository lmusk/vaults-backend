import { Types } from "mongoose";
import { Player } from "../models"

export const user_credit_debit = async ({ userid, amount }: { userid: Types.ObjectId, amount: number }) => {
    const rdata = await Player.findOneAndUpdate({ _id: userid }, { $inc: { credit:amount } }, { new: true })
    return rdata.credit
}