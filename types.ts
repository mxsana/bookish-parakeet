
export type Theme = 'blue' | 'green' | 'orange' | 'dark';

export interface InvoiceRow {
  id: string;
  date: string;
  description: string;
  quantity: number;
  isSpecial: boolean;
  note: string;
}

export interface InvoiceData {
  businessName: string;
  statementTitle: string;
  customerName: string;
  customerAddress: string;
  startDate: string;
  endDate: string;
  itemName: string;
  unitName: string;
  ratePerUnit: number;
  currencySymbol: string;
  discount: number;
  logoUrl?: string;
  rows: InvoiceRow[];
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  header: string;
}
