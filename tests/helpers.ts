import type { Book, Copy } from '../src/domain/book';
import type { Loan } from '../src/domain/loan';
import type { Member } from '../src/domain/member';
import { createInMemoryRepository } from '../src/repository/inMemory';
import type { LibraryRepository } from '../src/repository/types';

export const BOOKS: readonly Book[] = [
  { id: 'book-0001', isbn: '9784873115658', title: 'リーダブルコード', author: 'Dustin Boswell', publisher: 'オライリー・ジャパン' },
  { id: 'book-0002', isbn: '9784048930659', title: 'Clean Architecture', author: 'Robert C. Martin', publisher: 'KADOKAWA' },
  { id: 'book-0003', isbn: '9784274217883', title: 'テスト駆動開発', author: 'Kent Beck', publisher: 'オーム社' },
];

export const COPIES: readonly Copy[] = [
  { id: 'copy-0001', bookId: 'book-0001' },
  { id: 'copy-0002', bookId: 'book-0001' },
  { id: 'copy-0003', bookId: 'book-0001' },
  { id: 'copy-0004', bookId: 'book-0002' },
  { id: 'copy-0005', bookId: 'book-0003' },
  { id: 'copy-0006', bookId: 'book-0003' },
  { id: 'copy-0007', bookId: 'book-0003' },
  { id: 'copy-0008', bookId: 'book-0003' },
  { id: 'copy-0009', bookId: 'book-0003' },
];

export const GENERAL_MEMBER: Member = { id: 'member-0001', name: '佐藤 直樹', type: 'general' };
export const STUDENT_MEMBER: Member = { id: 'member-0002', name: '鈴木 彩', type: 'student' };
export const OTHER_MEMBER: Member = { id: 'member-0003', name: '高橋 健一', type: 'general' };

export const MEMBERS: readonly Member[] = [GENERAL_MEMBER, STUDENT_MEMBER, OTHER_MEMBER];

export function createTestRepository(loans: readonly Loan[] = []): LibraryRepository {
  return createInMemoryRepository({ books: BOOKS, copies: COPIES, members: MEMBERS, loans });
}

/** テスト用の貸出を組み立てる。 */
export function activeLoan(overrides: Partial<Loan> & Pick<Loan, 'id' | 'copyId' | 'memberId'>): Loan {
  return {
    loanedOn: '2026-08-01',
    dueOn: '2026-08-15',
    returnedOn: null,
    ...overrides,
  };
}

/** ローカルタイムゾーンでの日付を組み立てる。month は 1 始まり。 */
export function dateOf(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day);
}
