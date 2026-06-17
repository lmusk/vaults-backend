import path from 'path';
import multer from 'multer';
import { DIR } from '../conf';
import { File, NextFunction, Request, Response } from '../types';
import fs from 'fs';
import { sendError } from '../utils';

const defaultExtensions = [
  //Only images are allowed as default.
  '.png',
  '.jpg',
  '.gif',
  '.jpeg',
  '.jfif',
  '.webp',
  '.svg'
];

export const storage = multer.diskStorage({
  destination: (
    req: Request,
    file: File,
    callback: (error: Error | null, destination: string) => void
  ): void => {
    callback(null, path.join(`${DIR}/upload/`));
  },
  filename: (
    req: Request,
    file: File,
    callback: (error: Error | null, filename: string) => void
  ): void => {
    const ext = path.extname(file.originalname);
    callback(null, `${Date.now()}${ext}`);
  }
});

export const fileFilter = (
  req: Request,
  file: File,
  callback: (error: Error | null, type?: boolean) => void
): void => {
  const ext = path.extname(file.originalname);
  const fileTypes = defaultExtensions;
  if (fileTypes.indexOf(ext) === -1) {
    return callback(new Error('Only images are allowed'));
  }
  callback(null, true);
};

//uploading middleware-------------------************
const mkDirByURL = (folderURL: string): boolean => {
  try {
    if (!fs.existsSync(folderURL)) {
      fs.mkdirSync(folderURL, { recursive: true });
    }
    return true;
  } catch (e) {
    console.error(e, '---making folder------');
    return e;
  }
};

//return extension function. const settingExtCallback = (...) => {
//                              return (...) => {...}
//                           }
const settingExtCallback =
  (exts: any) =>
    (
      req: Request,
      file: File,
      callback: (error: Error | null, type?: boolean) => void
    ): void => {
      const ext = path.extname(file.originalname).toLowerCase().slice(1);
      const allowedExts = exts.map((e: string) => e.toLowerCase());
      if (exts !== '*' && allowedExts.indexOf(ext) === -1) {
        return callback(
          new Error(
            `Not Allowed Extensions.\nCurrent extension:${ext}\nAllowed extensions: ${allowedExts.join(', ')}`
          )
        );
      }
      callback(null, true);
    };

const filename = (
  req: Request,
  file: File,
  callback: (error: Error | null, filename: string) => void
): void => {
  const ext = path.extname(file.originalname);
  callback(null, `${Date.now()}${ext}`);
};

//

export const configUploading = (config: {
  fileConfig?: {
    fileSize?: number;
    files?: number; //file counts to upload
    extensions?: string[] | string; //extensions to upload
    fileURL?: string; //file URL to upload. If fileURL doesn't exist, it will create automatically.
  };
  options?: {
    isFolderByEmail?: boolean; //create folder for each email which logged in.
    isIgnoreToNext?: boolean; //if error occurs, can't invoke next function when isIgnoreToNext is false.
    single?: boolean; //singe file or multi files upload. When single is true, req.file and single is false, req.files.
    fieldName?: string; //This field is for single.
  };
  otherOptions?: object; //for multer options
}) => {
  //initialing.
  let { fileConfig, options } = config;
  const isIgnoreToNext = options?.isIgnoreToNext ?? true; //It will ignore error to run next function as default.
  const fileURL = fileConfig?.fileURL ?? ''; //preventing undefined.

  //to return middleware
  const uploadingMDW = (req: Request, res: Response, next: NextFunction) => {
    const fileLimit: any = {
      fileSize: fileConfig?.fileSize ?? 100 * 1024 * 1024, //default 10MB
      files: fileConfig?.files ?? 5 // files count to upload. default 5.
    };

    //create folder by user email if options is true. default is false.
    const fullPath = path.join(
      DIR,
      `/upload${fileURL}/${options?.isFolderByEmail ? req.user.email : ''}`
    );
    const mkRes: any = mkDirByURL(fullPath);
    if (mkRes !== true) {
      console.log(
        '\n-------****Error occurs while uploading at upload.ts file.-----\n'
      );
      if (options?.isIgnoreToNext) {
        req.uploadingErr = mkRes;
        return next();
      }
      return sendError({
        res,
        message: 'An Error is occurred while uploading.'
      });
    }

    const fileTypes = fileConfig?.extensions ?? defaultExtensions;

    const storage = multer.diskStorage({
      destination: fullPath,
      filename: filename
    });

    let upload;
    const isSingleKey = options?.single ?? false;
    if (!isSingleKey) {
      upload = multer({
        storage,
        limits: fileLimit,
        fileFilter: settingExtCallback(fileTypes),
        ...(config.otherOptions ?? {})
      }).any();
    } else {
      upload = multer({
        storage,
        limits: fileLimit,
        fileFilter: settingExtCallback(fileTypes),
        ...(config.otherOptions ?? {})
      }).single(options?.fieldName ?? 'file');
    }

    upload(req, res, function (err) {
      if (isIgnoreToNext) {
        req.uploadingErr = err;
        return next();
      } else {
        if (err) {
          console.log(
            '\n---------An error occurred when uploading, error info is below.\n\n',
            err,
            '\n\n'
          );
          //one who needs to handle err will add some code for him.
          if (err instanceof multer.MulterError) {
          }
          return sendError({
            res,
            message: 'An Error is occurred while uploading.'
          });
        } else return next();
      }
    });
  };

  return uploadingMDW;
};

export const payeeUploading = (req: Request, res: Response, next: NextFunction) => {
  
  const fullPath = path.join(
    DIR,
    `/upload_payee/`
  );
  const mkRes: any = mkDirByURL(fullPath);
  if (mkRes !== true) {
    console.log(
      '\n-------****Error occurs while uploading at upload.ts file.-----\n'
    );
    return sendError({
      res,
      message: 'An Error is occurred while uploading.'
    });
  }

  const storage = multer.diskStorage({
    destination: fullPath,
    filename: (req, file, cd)=>{
      const originalname = file.originalname;
      const filename = `${Date.now()}_${originalname}`
      cd(null, filename);
    }
  });

  const upload = multer({
    storage,
  }).array('files');

  upload(req, res, function (err) {
    if (err) {
      console.log(
        '\n---------An error occurred when uploading, error info is below.\n\n',
        err,
        '\n\n'
      );
      //one who needs to handle err will add some code for him.
      if (err instanceof multer.MulterError) {
      }
      return sendError({
        res,
        message: 'An Error is occurred while uploading.'
      });
    } else return next();
  });

};

export const vaultsUploading = (req: Request, res: Response, next: NextFunction) => {
  
  const fullPath = path.join(
    DIR,
    `/upload_vaults/`
  );
  const mkRes: any = mkDirByURL(fullPath);
  if (mkRes !== true) {
    console.log(
      '\n-------****Error occurs while uploading at upload.ts file.-----\n'
    );
    return sendError({
      res,
      message: 'An Error is occurred while uploading.'
    });
  }

  const storage = multer.diskStorage({
    destination: fullPath,
    filename: (req, file, cd)=>{
      const originalname = file.originalname;
      const filename = `${Date.now()}_${originalname}`
      cd(null, filename);
    }
  });

  const upload = multer({
    storage,
  }).array('file');

  upload(req, res, function (err) {
    if (err) {
      console.log(
        '\n---------An error occurred when uploading, error info is below.\n\n',
        err,
        '\n\n'
      );
      //one who needs to handle err will add some code for him.
      if (err instanceof multer.MulterError) {
      }
      return sendError({
        res,
        message: 'An Error is occurred while uploading.'
      });
    } else return next();
  });

};

export const limits = { fileSize: 1024 * 1024 };
