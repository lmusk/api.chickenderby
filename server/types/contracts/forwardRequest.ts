export interface ForwardRequest {
  from: string;
  to: string;
  token: string;
  txGas: number;
  tokenGasPrice: string;
  batchId: number;
  batchNonce: number;
  deadline: number;
  data: string;
}
