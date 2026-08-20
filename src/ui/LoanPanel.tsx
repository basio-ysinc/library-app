import { formatDate } from '../lib/date';
import type { Member } from '../domain/member';
import { MEMBER_TYPE_LABEL, policyOf } from '../domain/member';
import type { LoanView } from '../service/loanService';

interface Props {
  readonly member: Member | undefined;
  readonly loans: readonly LoanView[];
  readonly onReturn: (loanId: string) => void;
}

export function LoanPanel({ member, loans, onReturn }: Props) {
  if (member === undefined) {
    return (
      <section className="panel">
        <h2>貸出中の蔵書</h2>
        <p className="empty">会員を選択してください。</p>
      </section>
    );
  }

  const policy = policyOf(member);

  return (
    <section className="panel">
      <h2>貸出中の蔵書</h2>
      <p className="muted">
        {member.name}（{MEMBER_TYPE_LABEL[member.type]}）／ {loans.length} 冊 ・ 上限 {policy.maxLoans} 冊 ・ 貸出期間{' '}
        {policy.loanPeriodDays} 日
      </p>

      {loans.length === 0 ? (
        <p className="empty">貸出中の蔵書はありません。</p>
      ) : (
        <ul className="loan-list">
          {loans.map((view) => (
            <li key={view.loan.id} className={view.overdue ? 'loan overdue' : 'loan'}>
              <div>
                <p className="loan-title">{view.bookTitle}</p>
                <p className="muted">
                  返却期限 {formatDate(view.loan.dueOn)}
                  {view.overdue ? <span className="badge">延滞 {view.overdueDays} 日</span> : null}
                </p>
              </div>
              <button type="button" onClick={() => onReturn(view.loan.id)}>
                返却する
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
