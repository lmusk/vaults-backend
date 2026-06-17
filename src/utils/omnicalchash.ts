import Crypto from 'crypto';

/**
 * @param array $parameters
 * @param string $salt
 * @param string $hashing_method
 * @return null|string
 */

export const generateHashKey = (parameters: any, salt: string, hash_columns:any) => {
  let shasum = Crypto.createHash('sha512');
  let hash_data = salt;
  hash_columns.forEach(function (entry: string) {
    if (entry in parameters) {
      if (parameters[entry].length > 0) {
        hash_data += '|' + parameters[entry];
      }
    }
  });
  console.log(hash_data,"--hash_data--")
  return shasum.update(hash_data).digest('hex').toUpperCase();
};

/**
 * @param $salt
 * @param $response_json
 * @return bool
 */
export const responseHashCheck = (salt: string, response_array: any) => {
  if (!response_array.hash) {
    return false;
  }
  let response_hash = response_array['hash'];
  let response_json = '';
  Object.keys(response_array).forEach(function (v, i) {
    if (v != 'hash') {
      response_json += v + '=' + encodeURIComponent(response_array[v]) + '&';
    }
  });
  let calculated_hash = hashCalculate(salt, response_json);
  return response_hash == calculated_hash ? true : false;
};

export const hashCalculate = (salt: string, input_json: string) => {
  let hash_data = salt + input_json;
  let hash = Crypto.createHmac('sha512', salt).update(hash_data).digest('hex');
  return hash;
};
