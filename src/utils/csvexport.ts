import { stringify } from 'csv-stringify';
import fs from 'fs';
import { DIR } from '../conf';

const PDF = require('pdf-creator-node');

const csvstringify = async (data: any) => {
  return new Promise((resolve) => {
    stringify(data, function (err, output) {
      resolve(output);
    });
  });
};

const csvstringifytocolumn = async (data: any) => {
  return new Promise((resolve) => {
    const allColumns = Array.from(
      new Set(data.flatMap((row:any) => Object.keys(row)))
    );
    const transposedData: (string | number)[][] = allColumns.map((column: any) => {
      return [
        column,
        ...data.map((row: any) => (column in row ? row[column] ?? '' : ''))
      ];
    });
    stringify(transposedData, function (err, output) {
      resolve(output);
    });
  });
};

const pdfstringify = async (filename: string, data: any) => {
  return new Promise((resolve) => {
    var document = {
      html: data,
      data: {},
      path: filename,
      type: ''
    };
    var options = {
      format: 'A3',
      orientation: 'portrait',
      border: '10mm',
      childProcessOptions: {
        env: {
          OPENSSL_CONF: '/dev/null',
        },
      }
    };
    PDF.create(document, options)
      .then((res: any) => {
        console.log(res);
        resolve(true);
      })
      .catch((error: any) => {
        console.error(error);
        resolve(false);
      });
  });
};

export const create_csv_file = async (data: any, filename: string) => {
  const output: any = await csvstringify(data);
  await fs.writeFileSync(`${DIR}/uploadcsv/${filename}`, output, 'utf8');
  return true;
};

export const create_csv_file_1 = async (data: any, data1: any, filename: string) => {
  const output: any = await csvstringify(data);
  const output1: any = await csvstringifytocolumn(data1);
  await fs.writeFileSync(`${DIR}/uploadcsv/${filename}`, output1, 'utf8');
  await fs.appendFileSync(`${DIR}/uploadcsv/${filename}`, output, 'utf8');
  return true;
};

export const create_pdf_file = async (data: any, filename: string) => {
  const pdfBuffer: any = await pdfstringify(`${DIR}/upload_payee/${filename}`, data);
  // await fs.writeFileSync(`${DIR}/uploadcsv/${filename}`, pdfBuffer, 'utf8');
  return true;
};
