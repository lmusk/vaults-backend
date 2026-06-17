import { create_pdf_file } from '../utils/csvexport';
import { Cmsmanage, ICmsmanage, IUser, ORGCmsmanage } from '../models';
import { create_csv_file } from '../utils/csvexport';

export const getCmsconfig = async (params: string[]): Promise<ICmsmanage[]> => {
  return await Cmsmanage.find({ type: { $in: params } });
};

export const getCmsconfigByType = async (params: string): Promise<ICmsmanage[]> => {
  return await Cmsmanage.findOne({ type: params });
};

export const updateCmsconfig = (
  param: Partial<ICmsmanage>
): Promise<ICmsmanage> => {
  return Cmsmanage.findOneAndUpdate({ type: param.type }, param, {
    new: true,
    upsert: true
  });
};

export const getAvailable = async (
  param: any,
  type: string
): Promise<ICmsmanage> => {
  const query = {
    [`value.${param._id}`]: true,
    type
  };
  if (param.isOrg) {
    return ORGCmsmanage.findOne(query);
  } else {
    return Cmsmanage.findOne(query);
  }
};

export const export_UI_role_s = async (flag: string, data: any) => {
  let filename = '';
  switch (flag) {
    case 'Pdf':
      filename = `UI Role Config_${new Date().valueOf()}.pdf`;
      let table = '';
      table +=
        "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
      table += '<tr>';
      table += '<th >Side Menu Bar URL</th>';
      table += '<th >Export Button Name</th>';
      table += '<th >Roles Enabled for the Export</th>';
      table += '<th >Role Modified At</th>';
      table += '</tr>';

      data.forEach(function (row: any) {
        table += '<tr>';
        table += '<td>' + row.menuUrl + '</td>';
        table += '<td>' + row.exportablePageName + '</td>';
        table += '<td>' + row.users + '</td>';
        table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
        table += '</tr>';
      });
      table += '</table>';
      await create_pdf_file(table, filename);
      break;
    case 'Excel':
      let rows: any = [
        {
          menuUrl: 'Side Menu Bar URL',
          exportablePageName: 'Export Button Name',
          users: 'Roles Enabled for the Export',
          createdAt: 'Role Modified At'
        }
      ];
      for (let i in data) {
        rows.push({
          menuUrl: data[i].menuUrl,
          exportablePageName: data[i].exportablePageName,
          users: data[i].users,
          createdAt: new Date(data[i].createdAt).toDateString()
        });
      }
      filename = `UI Role Config_${new Date().valueOf()}.csv`;
      await create_csv_file(rows, filename);
      break;
  }
  return filename;
};
