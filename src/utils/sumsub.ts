import axios from "axios";
import CryptoJS from "crypto-js"

let secretKey = "rBmxRNAPJMXaimRC8NlZmyCciM0fZL6m"
let apptoken = "prd:NzFPnm7gLYV0Cf16GHkpkh6M.5CbBXXLf7lLHxdN85XbPaLHhnyfGCiud"

export const get_KYC_AccessToken = async (userId:string) => {
    
    let stamp = Math.floor(Date.now() / 1000).toString();
    let method = "post"
    let requesturl = `/resources/accessTokens?userId=${userId}&levelName=basic-kyc-level`
    let valueToSign = stamp + method.toUpperCase() + requesturl;
    console.log('valueToSign: ', valueToSign);
    var signature = CryptoJS.enc.Hex.stringify(CryptoJS.HmacSHA256(valueToSign,  secretKey));

    let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: `https://api.sumsub.com${requesturl}`,
        headers: {
            "X-App-Token":apptoken,
            "X-App-Access-Ts":stamp,
            "X-App-Access-Sig":signature,
            "Content-Type": "application/json"
        }
    };
    let rdata:any = null
    await axios
        .request(config)
        .then((response) => {
            rdata = response.data
        })
        .catch((error) => {
        console.error(error.response.data);
        });
    return rdata?.token ? rdata?.token : null;
};
