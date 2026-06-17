export type FxRateType = {
  source_amount: number;
  source_currency: string;
  target_currency: string;
};

export type PayinType = {
  amount: number
  currency: string
  country: string
  credit_wallet_id: string
  redirect_url?: string
};