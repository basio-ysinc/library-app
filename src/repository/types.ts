import type { Book, Copy } from '../domain/book';
import type { Loan } from '../domain/loan';
import type { Member } from '../domain/member';

/** 蔵書・会員・貸出を保持するデータセット。 */
export interface LibraryData {
  readonly books: readonly Book[];
  readonly copies: readonly Copy[];
  readonly members: readonly Member[];
  readonly loans: readonly Loan[];
}

export interface LibraryRepository {
  listBooks(): readonly Book[];
  findBook(bookId: string): Book | undefined;
  listCopies(bookId: string): readonly Copy[];
  findCopy(copyId: string): Copy | undefined;
  listMembers(): readonly Member[];
  findMember(memberId: string): Member | undefined;
  listLoans(): readonly Loan[];
  findLoan(loanId: string): Loan | undefined;
  /** 同一IDの貸出があれば置き換え、なければ追加する。 */
  saveLoan(loan: Loan): void;
  snapshot(): LibraryData;
}
