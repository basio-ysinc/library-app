export type MemberType = 'general' | 'student';

export interface Member {
  readonly id: string;
  readonly name: string;
  readonly type: MemberType;
}

export interface LoanPolicy {
  readonly maxLoans: number;
  readonly loanPeriodDays: number;
}

export const LOAN_POLICY: Record<MemberType, LoanPolicy> = {
  general: { maxLoans: 5, loanPeriodDays: 14 },
  student: { maxLoans: 10, loanPeriodDays: 21 },
};

export const MEMBER_TYPE_LABEL: Record<MemberType, string> = {
  general: '一般会員',
  student: '学生会員',
};

export function policyOf(member: Member): LoanPolicy {
  return LOAN_POLICY[member.type];
}
