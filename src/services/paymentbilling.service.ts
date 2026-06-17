// import httpStatus from 'http-status';
// import ApiError from '../utils/apierror';
import { PagenationProps, Pagination } from 'index';
import { Paymentbillingconf } from '../models';
import { Types } from 'mongoose';
import md5 from "md5"
import axios from 'axios';
import { BillingStatus } from '../config/status';
import { Paymentbillinghistory } from '../models';
import { user_credit_debit } from './player.service';
import { Accountstatement } from '../models';
import Randomstring from "randomstring"

export const request_payment = async ({ amount, username, userid }: { amount: number, username: string, userid: Types.ObjectId }) => {

    const pg_type = "p2p"
    const paymentbillingconf: any = await Paymentbillingconf.findOne({ name: pg_type })
    if (paymentbillingconf) {
        const currentTime = new Date().valueOf()
        const publickey = paymentbillingconf.paymentconf.publickey
        const orderId = Date.now() + "-" + Randomstring.generate({ length: 10, charset: "alphanumeric" })
        const currency = "INR"
        const privatekey = paymentbillingconf.paymentconf.privatekey
        const launchurl = paymentbillingconf.paymentconf.launchurl
        const sign = md5(publickey + currency + amount + orderId + currentTime + username + privatekey)
        const bopay = await axios.post(launchurl, {
            "publicKey": publickey,
            "currency": currency,
            "amount": amount,
            "trxId": orderId,
            "currentTime": currentTime,
            "sign": sign,
            username: username,
        })

        if (bopay.data && bopay.data.code === 0) {
            const trxdata = {
                orderId,
                status: BillingStatus.Pending,
                amount: amount,
                userid: userid
            }
            const his = await Paymentbillinghistory.create(trxdata)
            if (his) {
                return bopay.data.data.url
            } else {
                return null
            }
        } else {
            return null
        }
    } else {
        return null
    }

};

export const deposit_callback_payment = async ({ trxId, status }: { trxId: string, status: string }) => {
    const trx: any = (await Paymentbillinghistory.findOne({ orderId: trxId }).populate("userid"))
    if (trx) {
        if (status === BillingStatus.Approve) {
            if (trx.status !== BillingStatus.Approve) {
                const wallet = {
                    trxId: trxId,
                    credited: trx.amount,
                    debited: 0,
                    lastbalance: trx.userid.credit,
                    currentbalance: trx.userid.credit + trx.amount,
                    userid: trx.userid._id,
                    comment: "DEPOSIT"
                }
                await Accountstatement.create(wallet)
                await user_credit_debit({ userid: trx.userid._id, amount: trx.amount })
            }
        } else {
            if (trx.status === BillingStatus.Approve) {
                const wallet = {
                    trxId: trxId,
                    credited: trx.amount,
                    debited: 0,
                    lastbalance: trx.userid.credit,
                    currentbalance: trx.userid.credit + trx.amount,
                    userid: trx.userid._id,
                    comment: "WITHDRAWAL"
                }
                await user_credit_debit({ userid: trx.userid._id, amount: trx.amount * -1 })
                await Accountstatement.create(wallet)

            } else {

            }
        }

        await Paymentbillinghistory.findOneAndUpdate({ orderId: trxId }, { status })
    }
};

export const is_available_payment = async ({ userid }: { userid: Types.ObjectId }) => {
    const data =  await Paymentbillinghistory.findOne({userid, status:BillingStatus.Pending})
    if (data) {
        return false
    } else {
        return true
    }
}