import { Response } from 'express';
import { IOrgProfilePrice, OrgProfilePrice } from '../models';

import httpStatus from 'http-status';
import { sendError } from '../utils';
import { create_pdf_file } from '../utils/csvexport';
import { create_csv_file } from '../utils/csvexport';
import { PagenationProps } from 'index';

export const getPricing = async (params: PagenationProps) => {
  // return await OrgProfilePrice.find().populate('currency').populate("endeavor_name");
  return await OrgProfilePrice.paginate({}, {
    page: params.page,
    limit: params.pageSize,
    sortBy: 'createdAt:asc',
    populate: 'currency,endeavor_name'
  });
};

export const createPricing = async (param: IOrgProfilePrice, res: Response) => {
  if (await OrgProfilePrice.isFeeNameTaken(param.name)) {
    sendError({
      res,
      message: 'Fee Name is already taken',
      code: httpStatus.BAD_REQUEST
    });
    return false;
  }

  return await OrgProfilePrice.create(param);
};

export const updatePricing = (
  param: Partial<IOrgProfilePrice>
): Promise<IOrgProfilePrice> => {
  return OrgProfilePrice.findByIdAndUpdate(param.id, param, { new: true });
};

export const deletePricing = async (id: string) => {
  return await OrgProfilePrice.findByIdAndDelete(id);
};

export const export_pricing = async (flag: string) => {
  const statement: any = await OrgProfilePrice.find().populate('currency').populate("endeavor_name");
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `Orderprice_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >Service Fee Name</th>';
      table += '<th >Fee Currency</th>';
      table += '<th >PSP Name</th>';
      table += '<th >Endeavor Name</th>';
      table += '<th >Fee Fixed (Buy)</th>';
      table += '<th >Fee Percentage(Buy)</th>';
      table += '<th >Fee Fixed(Sell)</th>';
      table += '<th >Fee Percentage(Sell)</th>';
      table += '<th >Fee Description</th>';
      table += '</tr>';

      statement.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.name + '</td>';
        table += '<td>' + row.currency.currency + '</td>';
        table += '<td>' + (row.pspName ?? '') + '</td>';
        table += '<td>' + row.endeavor_name?.pro_name + '</td>';
        table += '<td>' + row.fixedFee_buy + '</td>';
        table += '<td>' + row.percentFee_buy + '</td>';
        table += '<td>' + row.fixedFee_sell + '</td>';
        table += '<td>' + row.percentFee_sell + '</td>';
        table += '<td>' + row.description + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          name: 'Service Fee Name',
          currency: 'Fee Currency',
          pspName: 'pspName',
          endeavor_name: 'Endeavor Name',
          fixedFee_buy: 'Fee Fixed (Buy)',
          percentFee_buy: 'Fee Percentage (Buy)',
          fixedFee_sell: 'Fee Fixed (Sell)',
          percentFee_sell: 'Fee Percentage (Sell)',
          description: 'Fee Description',
        }
      ];
      for (let i in statement) {
        rows.push({
          name: statement[i].name,
          currency: statement[i].currency.currency,
          pspName: statement[i].pspName ?? '',
          endeavor_name: statement[i].endeavor_name?.pro_name,
          fixedFee_buy: statement[i].fixedFee_buy,
          percentFee_buy: statement[i].percentFee_buy,
          fixedFee_sell: statement[i].fixedFee_sell,
          percentFee_sell: statement[i].percentFee_sell,
          description: statement[i].description,
        });
      }
      filename = `Orderprice_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
