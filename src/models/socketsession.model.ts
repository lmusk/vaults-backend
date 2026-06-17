import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface ISocketsession extends Document {
    socketid: string;
    userid: Schema.Types.ObjectId;
}

interface ISocketsesionModel extends Model<ISocketsession> {
    paginate: (filter: object, options?: object) => Promise<Pagination<ISocketsession>>;
}


const socketsesionSchema = new mongoose.Schema<ISocketsession, ISocketsesionModel>(
    {
        socketid: {
            required: true,
            type: String
        },
        userid: {
            required: true,
            type: Schema.Types.ObjectId,
            ref: 'players',
        },
    },
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
socketsesionSchema.plugin(toJSON);

// add plugin that converts mongoose to json
socketsesionSchema.plugin(paginate);

export const Socketsession = mongoose.model<ISocketsession, ISocketsesionModel>('socketsession', socketsesionSchema);
