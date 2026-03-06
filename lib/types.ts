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
  createdAt: string;
  sentAt?: string;
  paidAt?: string;
};

export type Client = {
  id: string;
  name: string;
  address: string;
  email?: string;
  phone?: string;
  territoryId: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type ValidationError = {
  field: string;
  message: string;
};
