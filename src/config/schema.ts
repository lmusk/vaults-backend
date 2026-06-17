const glob = require('glob');
export default async () => {
  const modelfiles = await glob(`./*`);
  try {
    modelfiles.forEach((file: string) => {
      let model: any = import(file);
    });
  } catch (e) {
    console.log('-------- error -------- : ', e)
    return false
  }
  return true;
};