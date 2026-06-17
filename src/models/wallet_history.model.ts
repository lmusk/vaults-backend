// import { toJSON, paginate } from './plugins/_index';
// import { Pagination } from '../types';
// import mongoose, { Document, Model, Types, Schema } from 'mongoose';
// import preMiddleware from '../utils/pre-middleware';

// export interface IWallet extends Document {
//   // player_id: Types.ObjectId;
//   customer_id: string;
//   wallet_id: string;
//   wallet_account_id: string;
//   currency: string;
//   balance: number;
// }

// interface IWalletModel extends Model<IWallet> {
//   paginate: (filter: object, options?: object) => Promise<Pagination<IWallet>>;
// }

// const walletSchema = new mongoose.Schema<IWallet, IWalletModel>(
//   {
//     // player_id: {
//     //     required: true,
//     //     type: Schema.Types.ObjectId,
//     //     ref: 'players'
//     // },
//     customer_id: {
//       required: true,
//       type: String
//     },
//     wallet_id: {
//       required: true,
//       type: String
//     },
//     wallet_account_id: {
//       required: true,
//       type: String
//     },
//     currency: {
//       required: true,
//       type: String
//     },
//     balance: {
//       type: Number,
//       required: true,
//       default: 0
//     }
//   },
//   {
//     timestamps: true
//   }
// );

// // add plugin that converts mongoose to json
// walletSchema.plugin(toJSON);

// // add plugin that converts mongoose to json
// walletSchema.plugin(paginate);

// export const Wallet = mongoose.model<IWallet, IWalletModel>(
//   'wallet',
//   preMiddleware(walletSchema)
// );
