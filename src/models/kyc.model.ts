import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IKYC extends Document {
  nationalIdentityCard: Object; // NATIONAL IDENTITY CARD
  passport: Object; // PASSPORT
  residencePermit: Object; // RESIDENCE PERMIT
  drivingLicense: Object; // DRIVING LICENSE
  identityPhotoSelfie: Object; // IDENTITY PHOTO SELFIE
  ejari: Object; // EJARI
  rentalContract: Object; // RENTAL CONTRACT
  employmentCertificate: Object; // EMPLOYMENT_CERTIFICATE
  paySlip: Object; // PAY SLIP
  utilityBill: Object; // UTILITY Bill
  bankStatement: Object; // BANK STATEMENT
  taxPayerIdentificationDocument: Object; // TAX PAYER IDENTIFICATION DOCUMENT
  visaDocument: Object; // VISA DOCUMENT
  immigrationDocument: Object; // IMMEGRATION DOCUMENT
  legalEntityDocument: Object; // LEGAL ENTITY DOCUMENT
  insuranceCertificate: Object; // INSURANCE CERTIFICATE
  migrationCard: Object; // MIGRATION CARD
  snils: Object; // SNILS
  studentId: Object; // STUDENT ID
  vehicleRegistrationCertificate: Object; // VEHICLE REGISTRATION CERTIFICATE
  voterId: Object; // VOTER ID
  workPatent: Object; // WORK PATENT
  workPermit: Object; // WORK PERMIT
  userEmail: string;
  createdBy: string;
  company_MOA: Object;
  company_AOA: Object;
  company_extract: Object;
  certification_of_incorporation: Object;
  group_ownership_structure: Object;
  UBO_Address_Proof: Object;
  Register_of_Directors: Object;
  Trade_License: Object;
  VAT_Registration_Certificate: Object;
  Bizfile_from_ACRA_for_Singapore_Company: Object;
}

interface IKYCModel extends Model<IKYC> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IKYC>>;
}

const fileInfo = {
  filename: String,
  createdAt: Date,
  status: String
};

const kycSchema = new mongoose.Schema<IKYC, IKYCModel>({
  createdBy: {
    type: String
  },
  userEmail: {
    type: String
  },
  passport: {
    // PASSPORT
    type: fileInfo
  },
  nationalIdentityCard: {
    //NATIONAL IDENTITY CARD
    type: fileInfo
  },
  residencePermit: {
    // RESIDENCE PERMIT
    type: fileInfo
  },
  drivingLicense: {
    // DRIVING LICENSE
    type: fileInfo
  },
  identityPhotoSelfie: {
    // IDENTITY PHOTO SELFIE
    type: fileInfo
  },
  company_MOA: {
    // Company MOA
    type: fileInfo
  },
  company_AOA: {
    // Company AOA
    type: fileInfo
  },
  company_extract: {
    // WORK PERMIT
    type: fileInfo
  },
  certification_of_incorporation: {
    // WORK PERMIT
    type: fileInfo
  },
  ejari: {
    // EJARI
    type: fileInfo
  },
  rentalContract: {
    // RENTAL CONTRACT
    type: fileInfo
  },
  employmentCertificate: {
    // EMPLOYMENT_CERTIFICATE
    type: fileInfo
  },
  paySlip: {
    // PAY SLIP
    type: fileInfo
  },
  utilityBill: {
    // UTILITY Bill
    type: fileInfo
  },
  bankStatement: {
    // BANK STATEMENT
    type: fileInfo
  },
  taxPayerIdentificationDocument: {
    // TAX PAYER IDENTIFICATION DOCUMENT
    type: fileInfo
  },
  visaDocument: {
    // VISA DOCUMENT
    type: fileInfo
  },
  immigrationDocument: {
    // IMMEGRATION DOCUMENT
    type: fileInfo
  },
  legalEntityDocument: {
    // LEGAL ENTITY DOCUMENT
    type: fileInfo
  },
  insuranceCertificate: {
    // INSURANCE CERTIFICATE
    type: fileInfo
  },
  migrationCard: {
    // MIGRATION CARD
    type: fileInfo
  },
  snils: {
    // SNILS
    type: fileInfo
  },
  studentId: {
    // STUDENT ID
    type: fileInfo
  },
  vehicleRegistrationCertificate: {
    // VEHICLE REGISTRATION CERTIFICATE
    type: fileInfo
  },
  voterId: {
    // VOTER ID
    type: fileInfo
  },
  workPatent: {
    // WORK PATENT
    type: fileInfo
  },
  workPermit: {
    // WORK PERMIT
    type: fileInfo
  },
  group_ownership_structure: {
    // WORK PERMIT
    type: fileInfo
  },
  UBO_Address_Proof: {
    // WORK PERMIT
    type: fileInfo
  },
  Register_of_Directors: {
    // WORK PERMIT
    type: fileInfo
  },
  Trade_License: {
    // WORK PERMIT
    type: fileInfo
  },
  VAT_Registration_Certificate: {
    // WORK PERMIT
    type: fileInfo
  },
  Bizfile_from_ACRA_for_Singapore_Company: {
    // WORK PERMIT
    type: fileInfo
  },
});

// add plugin that converts mongoose to json
kycSchema.plugin(toJSON);

// add plugin that converts mongoose to json
kycSchema.plugin(paginate);

export const KYCModel = mongoose.model<IKYC, IKYCModel>(
  'kyc',
  preMiddleware(kycSchema)
);
