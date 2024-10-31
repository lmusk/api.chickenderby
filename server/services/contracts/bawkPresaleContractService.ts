import { exponentialBackOff } from '../../utils/exponentialBackoff';
import { createCoupon, generateHashBuffer, getAdminSignerAddress, getBawkPresaleContract } from './web3Service';
import moment from 'moment-timezone';

export const getBawkPresaleContractAddress = async () => {
  const contract = await getBawkPresaleContract();
  return contract.options.address;
};

export const generateRefundSignature = async (userWalletId: string, amount: number) => {
  const { privateAddress: adminSignerPrivateAddress } = getAdminSignerAddress();
  const text = `bawk-presale-refund-won_amount-${amount}`;
  const hashBuffer = generateHashBuffer(['address', 'string'], [userWalletId, text]);
  const signerPvtKey = Buffer.from(adminSignerPrivateAddress, 'hex');
  return createCoupon(hashBuffer, signerPvtKey);
};

export const getBawkPresalePeriod = async () => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.PRESALE_PERIOD().call();

  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getBawkPresaleStartDate = async () => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.presaleStartDate().call();

  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getBawkPresalePeriodDate = async (): Promise<{
  presaleStartAt?: moment.Moment
  presaleEndAt?: moment.Moment
}> => {
  const presalePeriod = await getBawkPresalePeriod();
  const presaleStartDate = await getBawkPresaleStartDate();

  const presaleStartAt = presaleStartDate ? moment.unix(presaleStartDate) : null;
  const presaleEndAt = presaleStartAt ? presaleStartAt.clone().add(presalePeriod, 'seconds') : null;

  return {
    presaleStartAt,
    presaleEndAt,
  };
};

export const getBawkPresaleRefundPeriod = async () => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.MAX_REFUND_PERIOD().call();

  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getBawkPresaleRefundStartDate = async () => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.refundStartDate().call();

  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getBawkPresaleRefundPeriodDate = async (): Promise<{
  refundStartAt?: moment.Moment
  refundEndAt?: moment.Moment
}> => {
  const refundPeriod = await getBawkPresaleRefundPeriod();
  const refundStartDate = await getBawkPresaleRefundStartDate();

  const refundStartAt = refundStartDate ? moment.unix(refundStartDate) : null;
  const refundEndAt = refundStartAt ? refundStartAt.clone().add(refundPeriod, 'seconds') : null;

  return {
    refundStartAt,
    refundEndAt,
  };
};

export const getUserTotalReserved = async (userWalletId: string) => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.usersTotalReserved(userWalletId).call();

  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getUserRefunded = async (userWalletId: string) => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.usersRefunded(userWalletId).call();

  const { result } = await exponentialBackOff(func);

  return Number(result);
};

export const getBawkPresaleUserData = async (userWalletId: string) => {
  const sales = await getUserTotalReserved(userWalletId);
  const refunds = await getUserRefunded(userWalletId);

  return {
    sales,
    refunds,
  };
};

export const getBawkPresaleUsers = async (start: number, end: number) => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.getPresaleUsers(start, end).call();

  const { result } = await exponentialBackOff(func);
  return result;
};

export const getBawkPresaleUsersCount = async () => {
  const contract = await getBawkPresaleContract();

  const func = async () => contract.methods.getPresaleUsersCount().call();

  const { result } = await exponentialBackOff(func);
  return Number(result);
};
