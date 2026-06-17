import { isSuperAdmin } from '../utils/library';
import { PagenationProps, } from 'index';
import {
  apiAnalysis,
  IUser
} from '../models';
import { create_pdf_file } from '../utils/csvexport';
import { create_csv_file } from '../utils/csvexport';

type queryType = {
  createdAtFrom: string
  createdAtTo: string
  reqUrl: string
  pspName: string
}

export const getAPI_analysis_s = async (params: PagenationProps, user: IUser, query: queryType) => {
  if (!isSuperAdmin(user.permissionId._id)) return false
  let match: any = {};
  if (query) {
    Object.keys(query).map((key: keyof queryType) => {
      if (query[key]) match[key] = new RegExp(query[key] as string, 'i');
    });
    if (query.createdAtFrom) {
      delete match.createdAtFrom;
      delete match.createdAtTo;

      // Convert the query date to a Date object in UTC
      const fromDate = new Date(query.createdAtFrom);
      fromDate.setUTCHours(0, 0, 0, 0);

      // Set up the date range for the entire day in UTC
      let toDate
      if (query.createdAtTo) {
        toDate = new Date(query.createdAtTo);
      } else {
        toDate = new Date(fromDate);
      }
      toDate.setUTCDate(toDate.getUTCDate() + 1);
      toDate.setUTCHours(0, 0, 0, 0)

      match.createdAt = {
        $gte: fromDate,
        $lt: toDate
      };
    }
  }
  return await apiAnalysis.paginate(
    match,
    { page: params.page, limit: params.pageSize, sortBy: 'createdAt:desc', }
  );
};

export const logAPI_analysis_s = async (params: any, user: IUser) => {
  // if (!isSuperAdmin(user?.permissionId?._id)) return false
  try {
    await apiAnalysis.create(params);
    return true
  } catch (e) {
    console.error(e)
    return false
  }
};


export const exportAPI_analysis_s = async (flag: string, user: any) => {
  let statement = await apiAnalysis.find()
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `API Analysis___${new Date().valueOf()}.pdf`;
      let table = '';
      table += "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >API Request ID</th>';
      table += '<th >PSP Name</th>';
      table += '<th >API Request URL</th>';
      table += '<th >API Request sent to PSP</th>';
      table += '<th >Vaults Callback URL</th>';
      table += '<th >API Response sent from PSP</th>';
      table += '<th >Created At</th>';
      table += '</tr>';

      
      statement.forEach(function (row) {

        let reqData = row.reqData;
        if(typeof row.reqData == 'object') {
          reqData = JSON.stringify(row.reqData)
        }
        table += '<tr>';
        table += '<td>' + row._id + '</td>';
        table += '<td>' + row.pspName + '</td>';
        table += '<td>' + row.reqUrl + '</td>';
        table += '<td>' + reqData + '</td>';
        table += '<td>' + row.vaultCallbackURL + '</td>';
        table += '<td>' + row.resData + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          id: "API Request ID",
          pspName: "PSP Name",
          reqUrl: "API Request URL",
          reqData: "API Request sent to PSP",
          vaultCallbackURL: "Vaults Callback URL",
          resData: "API Response sent from PSP",
          createdAt: 'Created At',
        }
      ];
      for (let i in statement) {
        rows.push({
          pspName: statement[i]._id,
          reqUrl: statement[i].reqUrl,
          reqData: statement[i].reqData,
          vaultCallbackURL: statement[i].vaultCallbackURL,
          resData: statement[i].resData,
          createdAt: new Date(statement[i].createdAt).toDateString(),
        });
      }
      filename = `API Analysis___${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};