import { isOrgAdmin, isOrgCustomer, isOrgUser, isSuperAdmin, objectId } from '../utils/library';
import { PagenationProps } from 'index';
import { organizationAdminUserPermisionId } from '../config/status';

import { MA_doc, IUser, User, ORGUser } from '../models';
import { create_csv_file, create_pdf_file } from '../utils/csvexport';

interface QueryType {
	email: string,
	status: string
}

export const getByPaginate = async (
	params: PagenationProps,
	user: IUser,
	query?: QueryType
) => {
	const page = params.page || 1;
	const limit = params.pageSize || 10;
	const skip = (page - 1) * limit;

	const otherMatch: any = {}
	let emailMatch: any = { isDelete: false }
	emailMatch.permissionId = objectId(organizationAdminUserPermisionId)
	if (!isSuperAdmin(user.permissionId._id)) {
		emailMatch = { email: user.email }
	}

	if (query.email.length > 0) {
		otherMatch["email"] = new RegExp(query.email, 'i')
	}
	query.status == 'approved' ? otherMatch["mss_aggrement.status"] = true : query.status == 'pending' ? otherMatch["mss_aggrement.status"] = false : ''

	const users = await ORGUser.aggregate([
		{
			$match: emailMatch
		},
		{
			$lookup: {
				from: 'mss_aggrements',   // Name of the `bankAccount` collection in MongoDB
				localField: 'email',  // Field in the `User` model (assumed to reference bankAccount)
				foreignField: 'mss_email',    // Field in the `bankAccount` model
				as: 'mss_aggrement'
			}
		},
		{
			$lookup: {
				from: 'orgpermissions', // Assuming `permissionId` refers to a permissions collection
				localField: 'permissionId',
				foreignField: '_id',
				as: 'permissionId'
			}
		},
		{
			$unwind: '$permissionId' // Deconstruct the array from the lookup
		},
		{
			$project: {
				username: 1,
				id: 1,
				mss_aggrement: 1,
				email: 1,
				permissionId: 1
			}
		},
		{
			$match: otherMatch
		},
		{
			$skip: skip // Skip the documents for pagination
		},
		{
			$limit: limit // Limit the number of documents for pagination
		}
	]);

	const totalCount = await ORGUser.countDocuments(emailMatch);
	const totalPages = totalCount / limit;

	// Return the paginated result and total count
	return {
		data: users,
		totalCount,
		page,
		limit,
		totalPages
	};
};

export const changeMssStatus = async (mss_email: string, status: boolean) => {
	return await MA_doc.updateOne({ mss_email }, { status })
}

export const checkMssStatus = async (user: any) => {
	if (isSuperAdmin(user.permissionId._id)) {
		return { status: true, org_admin_email: 'superadmin@gmail.com' }
	}
	else if (isOrgAdmin(user.permissionId._id)) {
		let isExistAndApproved = await MA_doc.findOne({ mss_email: user.email, status: true })
		return isExistAndApproved ? { status: true, org_admin_email: '' } : { status: false, org_admin_email: '' }
	} else if (isOrgCustomer(user.permissionId._id) || isOrgUser(user.permissionId._id)) {
		let org = await ORGUser.findById(user._id)
		let org_admin = await ORGUser.findOne({ _id: org.orguser_id })
		let isExistAndApproved = await MA_doc.findOne({ mss_email: org_admin.email, status: true })
		return isExistAndApproved ? { status: true, org_admin_email: org_admin.email } : { status: false, org_admin_email: org_admin.email }
	} else return { status: true, org_admin_email: '' }
}

export const create = async (params: any): Promise<any | false> => {
	try {
		let result = await MA_doc.findOne({ mss_email: params.mss_email });
		if (result) await MA_doc.updateOne({ mss_email: params.mss_email }, params)
		else MA_doc.create(params)
		return true;
	} catch (err) {
		return false;
	}
};


export const export_Mss_aggrement = async (flag: string, user: any) => {
	let statement;
	if (isSuperAdmin(user.permissionId._id)) {
		statement = await MA_doc.find()
	} else {
		statement = await MA_doc.find({ mss_email: user.email })
	}

	let filename = '';
	switch (flag) {
		case 'Pdf':
			filename = `MSS_Agreements_${new Date().valueOf()}.pdf`;
			let table = '';
			table += "<table border='1' style='width:100%;word-break:break-word;;font-size:13px;'>";
			table += '<tr>';
			table += '<th >User Email</th>';
			table += '<th >Document Name</th>';
			table += '<th >Document Id</th>';
			table += '<th >Created At</th>';
			table += '</tr>';

			statement.forEach(function (row) {
				table += '<tr>';
				table += '<td>' + row.mss_email + '</td>';
				table += '<td>' + row.docname + '</td>';
				table += '<td>' + row.doc_id + '</td>';
				table += '<td>' + new Date(row.createdAt).toDateString() + '</td>';
				table += '</tr>';
			});
			table += '</table>';
			await create_pdf_file(table, filename);
			break;
		case 'Excel':
			let rows: any = [
				{
					mss_email: 'User Email',
					docname: 'Document Name',
					doc_id: 'Document Id',
					createdAt: 'Created At',
				}
			];
			for (let i in statement) {
				rows.push({
					mss_email: statement[i].mss_email,
					docname: statement[i].docname,
					doc_id: statement[i].doc_id,
					createdAt: new Date(statement[i].createdAt).toDateString(),
				});
			}
			filename = `MSS_Agreements_${new Date().valueOf()}.csv`;
			await create_csv_file(rows, filename);
			break;
	}
	return filename;
}