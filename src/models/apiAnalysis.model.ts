import mongoose, { Document, Model } from 'mongoose';
import { Pagination } from 'index';
import { toJSON, paginate } from './plugins/_index';
import preMiddleware from '../utils/pre-middleware';

export interface apiAnalysisModelType extends Document {
    pspName: string; //PSP Name (who receive the API Request from Vaults)
    createdAt: string; //API Request Created Timestamp(Request created Timestamp is created when requesting)
    reqUrl: string; //API Request URL
    reqData: Object; //API Request sent to PSP
    vaultCallbackURL: string; //Vaults Callback URL
    resData: Object; //API Response sent from PSP
}

interface analysisModel extends Model<apiAnalysisModelType> {
    paginate: (filter: object, options?: object) => Promise<Pagination<apiAnalysisModelType>>;
}

const apiAnalysisSchema = new mongoose.Schema<apiAnalysisModelType, analysisModel>({
    pspName: {//PSP Name
        required: true,
        type: String,
    },
    reqUrl: { //API Request URL
        required: true,
        type: String,
    },
    reqData: { //API Request sent to PSP
        required: true,
        type: Object,
    },
    vaultCallbackURL: { //Vaults Callback URL
        required: true,
        type: String,
    },
    resData: { //API Response sent from PSP
        required: true,
        type: Object,
    },

},
    {
        timestamps: true
    }
);

// add plugin that converts mongoose to json
apiAnalysisSchema.plugin(toJSON);
apiAnalysisSchema.plugin(paginate);

export const apiAnalysis = mongoose.model<apiAnalysisModelType, analysisModel>('api_analysis', preMiddleware(apiAnalysisSchema));
