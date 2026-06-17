import { toJSON, paginate } from './plugins/_index';
import { Pagination } from '../types';
import mongoose, { Document, Model, Types, Schema } from 'mongoose';
import preMiddleware from '../utils/pre-middleware';

export interface IOrgKYC extends Document {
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
  register_of_Directors: Object;
  Trade_License: Object;
  VAT_Registration_Certificate: Object;
  Bizfile_from_ACRA_for_Singapore_Company: Object;
}

interface IORG_KYCModel extends Model<IOrgKYC> {
  paginate: (filter: object, options?: object) => Promise<Pagination<IOrgKYC>>;
}

const fileInfo = {
  filename: String,
  createdAt: Date,
  status: String
};

const fileInfoDefaultValue: any = {
  filename: '',
  createdAt: Date.now(),
  status: 'Postpone Evaluation'
};

const kycSchema = new mongoose.Schema<IOrgKYC, IORG_KYCModel>({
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
  group_ownership_structure: {
    // WORK PERMIT
    type: fileInfo
  },
  UBO_Address_Proof: {
    // WORK PERMIT
    type: fileInfo
  },
  register_of_Directors: {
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

  // STEP4
  
  ejari: {
    // EJARI
    required: true,
    type: fileInfo,
    default: fileInfoDefaultValue
  },
  rentalContract: {
    // RENTAL CONTRACT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  employmentCertificate: {
    // EMPLOYMENT_CERTIFICATE
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  paySlip: {
    // PAY SLIP
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  utilityBill: {
    // UTILITY Bill
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  bankStatement: {
    // BANK STATEMENT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  taxPayerIdentificationDocument: {
    // TAX PAYER IDENTIFICATION DOCUMENT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  visaDocument: {
    // VISA DOCUMENT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  immigrationDocument: {
    // IMMEGRATION DOCUMENT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  legalEntityDocument: {
    // LEGAL ENTITY DOCUMENT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  insuranceCertificate: {
    // INSURANCE CERTIFICATE
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  migrationCard: {
    // MIGRATION CARD
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  snils: {
    // SNILS
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  studentId: {
    // STUDENT ID
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  vehicleRegistrationCertificate: {
    // VEHICLE REGISTRATION CERTIFICATE
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  voterId: {
    // VOTER ID
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  workPatent: {
    // WORK PATENT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
  workPermit: {
    // WORK PERMIT
    type: fileInfo,
    default: fileInfoDefaultValue,
    required: true
  },
});

// add plugin that converts mongoose to json
kycSchema.plugin(toJSON);

// add plugin that converts mongoose to json
kycSchema.plugin(paginate);

export const ORG_KYCModel = mongoose.model<IOrgKYC, IORG_KYCModel>(
  'orgkyc',
  preMiddleware(kycSchema)
);
