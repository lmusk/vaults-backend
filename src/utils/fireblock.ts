import { readFileSync } from 'fs';
import { Fireblocks, BasePath } from "@fireblocks/ts-sdk";
import { getRandomDigit } from './library';

const FIREBLOCKS_API_SECRET_PATH = "./src/utils/fireblocks_secret.key";
// Initialize a Fireblocks API instance with local variables
const fireblocks = new Fireblocks({
    apiKey: "d5bb71f6-2787-4ab5-b8db-a557633c940e",
    basePath: BasePath.US, // or assign directly to "https://sandbox-api.fireblocks.io/v1";
    secretKey: readFileSync(FIREBLOCKS_API_SECRET_PATH, "utf8"),
});

export const createVaultAccount = async () => {
    console.log("I am called.");
    let body:any = {
        createVaultAccountRequest: {
            name: 'ms'
        },
        idempotencyKey: getRandomDigit(),
    };
    await fireblocks.vaults.createVaultAccount(body).then((res) => {
        console.log('API called successfully. Returned data: ' + JSON.stringify(res, null, 2));
        return res
    }).catch((error) => console.error(error));
    return 
}