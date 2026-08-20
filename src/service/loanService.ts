import { pickCopyToLend } from '../domain/book';
import type { DomainError } from '../domain/errors';
import { domainError } from '../domain/errors';
import type { Loan } from '../domain/loan';
import { calculateDueOn, calculateOverdueDays, isOverdue, isReturned } from '../domain/loan';
import { policyOf } from '../domain/member';
import type { Result } from '../domain/result';
import { err, ok } from '../domain/result';
import { toDateOnly } from '../lib/date';
import type { LibraryRepository } from '../repository/types';

export interface LendBookInput {
  readonly memberId: string;
  readonly bookId: string;
  /** 現在日。呼び出し側から渡す。 */
  readonly now: Date;
  /** 採番済みの貸出ID。呼び出し側から渡す。 */
  readonly loanId: string;
}

export interface ReturnBookInput {
  readonly loanId: string;
  readonly now: Date;
}

/** 画面表示用に貸出へ書籍情報と延滞状況を添えたもの。 */
export interface LoanView {
  readonly loan: Loan;
  readonly bookTitle: string;
  readonly memberName: string;
  readonly overdue: boolean;
  readonly overdueDays: number;
}

function activeLoans(repository: LibraryRepository): readonly Loan[] {
  return repository.listLoans().filter((loan) => !isReturned(loan));
}

export function lendBook(repository: LibraryRepository, input: LendBookInput): Result<Loan, DomainError> {
  const member = repository.findMember(input.memberId);
  if (member === undefined) {
    return err(domainError('MemberNotFound'));
  }

  const book = repository.findBook(input.bookId);
  if (book === undefined) {
    return err(domainError('BookNotFound'));
  }

  const active = activeLoans(repository);
  const lentByMember = active.filter((loan) => loan.memberId === member.id);
  if (lentByMember.length >= policyOf(member).maxLoans) {
    return err(domainError('LoanLimitExceeded'));
  }

  const lentCopyIds = new Set(active.map((loan) => loan.copyId));
  const copy = pickCopyToLend(repository.listCopies(book.id), lentCopyIds);
  if (copy === undefined) {
    return err(domainError('OutOfStock'));
  }

  const loanedOn = toDateOnly(input.now);
  const loan: Loan = {
    id: input.loanId,
    copyId: copy.id,
    memberId: member.id,
    loanedOn,
    dueOn: calculateDueOn(loanedOn, member),
    returnedOn: null,
  };
  repository.saveLoan(loan);
  return ok(loan);
}

export function returnBook(repository: LibraryRepository, input: ReturnBookInput): Result<Loan, DomainError> {
  const loan = repository.findLoan(input.loanId);
  if (loan === undefined) {
    return err(domainError('LoanNotFound'));
  }
  if (isReturned(loan)) {
    return err(domainError('AlreadyReturned'));
  }

  const returned: Loan = { ...loan, returnedOn: toDateOnly(input.now) };
  repository.saveLoan(returned);
  return ok(returned);
}

function toView(repository: LibraryRepository, loan: Loan, now: Date): LoanView {
  const copy = repository.findCopy(loan.copyId);
  const book = copy === undefined ? undefined : repository.findBook(copy.bookId);
  const member = repository.findMember(loan.memberId);
  return {
    loan,
    bookTitle: book?.title ?? '（不明な書籍）',
    memberName: member?.name ?? '（不明な会員）',
    overdue: isOverdue(loan, now),
    overdueDays: calculateOverdueDays(loan, now),
  };
}

/** 会員が貸出中の一覧。返却期限の昇順。 */
export function listActiveLoansOfMember(
  repository: LibraryRepository,
  memberId: string,
  now: Date,
): readonly LoanView[] {
  return activeLoans(repository)
    .filter((loan) => loan.memberId === memberId)
    .map((loan) => toView(repository, loan, now))
    .sort((a, b) => a.loan.dueOn.localeCompare(b.loan.dueOn));
}
