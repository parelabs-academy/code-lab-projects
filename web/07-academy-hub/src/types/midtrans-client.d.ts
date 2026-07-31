declare module "midtrans-client" {
  interface SnapConfig {
    isProduction: boolean;
    serverKey: string;
    clientKey?: string;
  }

  interface TransactionDetails {
    order_id: string;
    gross_amount: number;
  }

  interface CustomerDetails {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  }

  interface ItemDetail {
    id: string;
    price: number;
    quantity: number;
    name: string;
  }

  interface SnapTransactionParam {
    transaction_details: TransactionDetails;
    customer_details?: CustomerDetails;
    item_details?: ItemDetail[];
    [key: string]: unknown;
  }

  interface SnapTransactionResult {
    token: string;
    redirect_url: string;
  }

  class Snap {
    constructor(config: SnapConfig);
    createTransaction(param: SnapTransactionParam): Promise<SnapTransactionResult>;
    createTransactionToken(param: SnapTransactionParam): Promise<string>;
    createTransactionRedirectUrl(param: SnapTransactionParam): Promise<string>;
  }

  class CoreApi {
    constructor(config: SnapConfig);
    charge(param: Record<string, unknown>): Promise<Record<string, unknown>>;
    capture(transactionId: string): Promise<Record<string, unknown>>;
    approve(transactionId: string): Promise<Record<string, unknown>>;
    deny(transactionId: string): Promise<Record<string, unknown>>;
    cancel(transactionId: string): Promise<Record<string, unknown>>;
    expire(transactionId: string): Promise<Record<string, unknown>>;
    refund(transactionId: string, param?: Record<string, unknown>): Promise<Record<string, unknown>>;
    transaction: {
      status(transactionId: string): Promise<Record<string, unknown>>;
      statusb2b(transactionId: string): Promise<Record<string, unknown>>;
      notification(notificationObj: Record<string, unknown>): Promise<Record<string, unknown>>;
    };
  }

  export { Snap, CoreApi };
}
