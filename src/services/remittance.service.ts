import { isSuperAdmin } from '../utils/library';
import { PagenationProps } from 'index';

import { MA_doc, IUser, User, Remittance } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';

interface QueryType {
    createdAtFrom: string | Date | null | undefined,
    createdAtTo: string | Date | null | undefined
}

export const getByPaginate = async (
    params: PagenationProps,
    user: IUser,
    query?: QueryType
) => {
    const page = params.page || 1;
    const limit = params.pageSize || 10;
    const skip = (page - 1) * limit;

    let match: any = {}
    if (!isSuperAdmin(user.permissionId._id)) {
        return false;
    }

    if (query) {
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
    const remi = await Remittance.aggregate([
        {
            $match: match
        },
        {
            $skip: skip // Skip the documents for pagination
        },
        {
            $limit: limit // Limit the number of documents for pagination
        }
    ]);

    const totalCount = await Remittance.countDocuments(match);
    const totalPages = totalCount / limit;

    // Return the paginated result and total count
    return {
        data: remi,
        totalCount,
        page,
        limit,
        totalPages
    };
};

export const create = async (params: any): Promise<any | false> => {
    try {
        Remittance.create(params);
        return true;
    } catch (err) {
        console.error(err)
        return false;
    }
};


export const export_remittance = async (flag: string, user: any) => {
    let statement;
    if (isSuperAdmin(user.permissionId._id)) {
        statement = await Remittance.find()
    } else {
        statement = await Remittance.find({ mss_email: user.email })
    }

    let filename = '';
    switch (flag) {
        case 'Pdf':
            filename = `Manual Remittance${new Date().valueOf()}.pdf`;
            let table = '';
            table += "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
            table += '<tr>';
            table += '<th >Search Merchant</th>';
            table += '<th >Transfer Type</th>';
            table += '<th >Amount</th>';
            table += '<th >Merchant Reference Number</th>';
            table += '<th >Beneficiary Type</th>';
            table += '<th >Beneficiary A/C No</th>';
            table += '<th >Beneficiary IFSC Code</th>';
            table += '<th >Beneficiary Name</th>';
            table += '<th >Beneficiary Name</th>';
            table += '<th >Beneficiary Name</th>';
            table += '<th >Created At</th>';
            table += '</tr>';

            statement.forEach(function (row) {
                table += '<tr>';
                table += '<td>' + row.merchant + '</td>';
                table += '<td>' + row.transfer_type + '</td>';
                table += '<td>' + row.amount + '</td>';
                table += '<td>' + row.merchant_rNum + '</td>';
                table += '<td>' + row.benefy_type + '</td>';
                table += '<td>' + row.benefy_no + '</td>';
                table += '<td>' + row.benefy_ifsc + '</td>';
                table += '<td>' + row.benefy_name + '</td>';
                table += '<td>' + row.benefy_bank + '</td>';
                table += '<td>' + row.benefy_bank_branch + '</td>';
                table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
                table += '</tr>';
            });
            table += '</table>';
            await create_pdf_file(table, filename);
            break;
        case 'Excel':
            let rows: any = [
                {
                    merchant: "Search Merchant",
                    transfer_type: "Transfer Type",
                    amount: "Amount",
                    merchant_rNum: "Merchant Reference Number",
                    benefy_type: "Beneficiary Type",
                    benefy_no: "Beneficiary A/C No",
                    benefy_ifsc: "Beneficiary IFSC Code",
                    benefy_name: "Beneficiary Name",
                    benefy_bank: "Beneficiary Name",
                    benefy_bank_branch: "Beneficiary Name",
                }
            ];
            for (let i in statement) {
                rows.push({
                    merchant: statement[i].merchant,
                    transfer_type: statement[i].transfer_type,
                    amount: statement[i].amount,
                    merchant_rNum: statement[i].merchant_rNum,
                    benefy_type: statement[i].benefy_type,
                    benefy_no: statement[i].benefy_no,
                    benefy_ifsc: statement[i].benefy_ifsc,
                    benefy_name: statement[i].benefy_name,
                    benefy_bank: statement[i].benefy_bank,
                    benefy_bank_branch: statement[i].benefy_bank_branch,
                    createdAt: new Date(statement[i].createdAt).toDateString(),
                });
            }
            filename = `Manual Remittance_${new Date().valueOf()}.csv`;
            await create_csv_file(rows, filename);
            break;
    }
    return filename;
}