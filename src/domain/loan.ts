import type { DateOnly } from '../lib/date';
import { addDays, diffInDays, toDateOnly } from '../lib/date';
import type { Member } from './member';
import { policyOf } from './member';

export interface Loan {
  readonly id: string;
  readonly copyId: string;
  readonly memberId: string;
  readonly loanedOn: DateOnly;
  readonly dueOn: DateOnly;
  /** 未返却の場合は null。 */
  readonly returnedOn: DateOnly | null;
}

/** 返却期限は「貸出日 + 会員種別ごとの貸出期間」。 */
export function calculateDueOn(loanedOn: DateOnly, member: Member): DateOnly {
  return addDays(loanedOn, policyOf(member).loanPeriodDays);
}

export function isReturned(loan: Loan): boolean {
  return loan.returnedOn !== null;
}

/**
 * 延滞日数。返却済みなら返却日、未返却なら現在日を基準日とする。
 * 返却期限当日またはそれ以前であれば 0 日。
 */
export function calculateOverdueDays(loan: Loan, now: Date): number {
  const basis = loan.returnedOn ?? toDateOnly(now);
  const days = diffInDays(loan.dueOn, basis);
  return days > 0 ? days : 0;
}

/** 貸出中かつ返却期限を過ぎているか。 */
export function isOverdue(loan: Loan, now: Date): boolean {
  if (isReturned(loan)) {
    return false;
  }
  return diffInDays(loan.dueOn, toDateOnly(now)) >= 0;
}
