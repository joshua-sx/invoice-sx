export type TaxDisplayRule = "discouraged" | "required" | "prohibited";

export type TerritoryConfig = {
  id: string;
  name: string;
  code: string;
  currency: string;
  currencySymbol: string;
  taxDisplay: TaxDisplayRule;
  taxLabel: string;
  taxDescription: string;
  mandatoryFields: string[];
  bankIdentifierLabel: string;
  bankOptions: string[];
  businessEntityTypes: string[];
};

export type InvoiceLineItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type InvoiceDraft = {
  id: string;
  territoryId: string;
  businessName: string;
  businessType: string;
  businessTaxId: string;
  businessAddress: string;
  clientName: string;
  clientAddress: string;
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  bankName: string;
  bankIdentifier: string;
  paymentInstructions: string;
  notes: string;
  taxRate: number;
  lineItems: InvoiceLineItem[];
  updatedAt: string;
};

export type InvoiceStatus = "draft" | "sent" | "paid";

export type Invoice = InvoiceDraft & {
  status: InvoiceStatus;
  clientId?: string;
  createdAt: string;
  sentAt?: string;
  paidAt?: string;
};

export type Client = {
  id: string;
  name: string;
  companyName?: string;
  address: string;
  email?: string;
  phone?: string;
  taxId?: string;
  territoryId: string;
  defaultCurrency?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type ValidationError = {
  field: string;
  message: string;
};

export type BusinessProfile = {
  id: string;
  businessName: string;
  businessLogo?: string;
  primaryTerritoryId: string;
  email?: string;
  phone?: string;
  website?: string;
  createdAt: string;
  updatedAt: string;
};

export type TerritoryRegistration = {
  id: string;
  profileId: string;
  territoryId: string;
  businessType: string;
  taxId: string;
  address: string;
  bankName: string;
  bankIdentifier: string;
  paymentInstructions: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AppSettings = {
  id: string;
  invoicePrefix?: string;
  invoiceStartNumber?: number;
  defaultDueDateDays: number;
  defaultNotes?: string;
  dateFormat: "us" | "eu" | "iso";
  createdAt: string;
  updatedAt: string;
};
