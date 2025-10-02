export interface Payment {
  id: string;
  amount: number; // cents
  currency: string;
  scheduled_date: string; // YYYY-MM-DD
  recipient: string;
}

export interface PaymentDTO extends Payment {
  due_within_24h: boolean;
}

export interface FilterParams {
  after?: string;
  before?: string;
  recipient?: string;
}
