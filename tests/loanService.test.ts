import { describe, expect, it } from 'vitest';
import { calculateOverdueDays } from '../src/domain/loan';
import { lendBook, listActiveLoansOfMember, returnBook } from '../src/service/loanService';
import { searchBooks } from '../src/service/searchService';
import { GENERAL_MEMBER, OTHER_MEMBER, STUDENT_MEMBER, activeLoan, createTestRepository, dateOf } from './helpers';

describe('貸出', () => {
  it('一般会員が借りると返却期限は14日後になる', () => {
    // Given: 一般会員が1冊も借りていない
    const repository = createTestRepository();
    // When: 2026-08-05 に借りる
    const result = lendBook(repository, {
      memberId: GENERAL_MEMBER.id,
      bookId: 'book-0001',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: 貸出が成立し、返却期限は 2026-08-19 になる
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.loanedOn).toBe('2026-08-05');
      expect(result.value.dueOn).toBe('2026-08-19');
    }
  });

  it('学生会員が借りると返却期限は21日後になる', () => {
    // Given: 学生会員が1冊も借りていない
    const repository = createTestRepository();
    // When: 2026-08-05 に借りる
    const result = lendBook(repository, {
      memberId: STUDENT_MEMBER.id,
      bookId: 'book-0001',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: 返却期限は 2026-08-26 になる
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.dueOn).toBe('2026-08-26');
    }
  });

  it('蔵書IDの昇順で最も小さい蔵書が割り当てられる', () => {
    // Given: 書籍の蔵書がすべて貸出可能である
    const repository = createTestRepository();
    // When: 借りる
    const result = lendBook(repository, {
      memberId: GENERAL_MEMBER.id,
      bookId: 'book-0001',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: copy-0001 が割り当てられる
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.copyId).toBe('copy-0001');
    }
  });

  it('同一書籍に貸出可能な蔵書が残っていれば借りられる', () => {
    // Given: 蔵書3冊のうち2冊が貸出中である
    const repository = createTestRepository([
      activeLoan({ id: 'loan-0001', copyId: 'copy-0001', memberId: OTHER_MEMBER.id }),
      activeLoan({ id: 'loan-0002', copyId: 'copy-0002', memberId: STUDENT_MEMBER.id }),
    ]);
    // When: 別の会員が同じ書籍を借りる
    const result = lendBook(repository, {
      memberId: GENERAL_MEMBER.id,
      bookId: 'book-0001',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: 貸出が成立し、貸出可能冊数は0冊になる
    expect(result.ok).toBe(true);
    const summary = searchBooks(repository, 'リーダブル')[0];
    expect(summary.availableCopies).toBe(0);
  });

  it('貸出可能な蔵書がない場合は OutOfStock になる', () => {
    // Given: 書籍の蔵書がすべて貸出中である
    const repository = createTestRepository([
      activeLoan({ id: 'loan-0001', copyId: 'copy-0004', memberId: OTHER_MEMBER.id }),
    ]);
    // When: 別の会員が借りようとする
    const result = lendBook(repository, {
      memberId: GENERAL_MEMBER.id,
      bookId: 'book-0002',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: OutOfStock になる
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('OutOfStock');
    }
  });

  it('一般会員が5冊借りている場合は LoanLimitExceeded になる', () => {
    // Given: 一般会員が5冊を貸出中である
    const repository = createTestRepository([
      activeLoan({ id: 'loan-0001', copyId: 'copy-0001', memberId: GENERAL_MEMBER.id }),
      activeLoan({ id: 'loan-0002', copyId: 'copy-0004', memberId: GENERAL_MEMBER.id }),
      activeLoan({ id: 'loan-0003', copyId: 'copy-0005', memberId: GENERAL_MEMBER.id }),
      activeLoan({ id: 'loan-0004', copyId: 'copy-0006', memberId: GENERAL_MEMBER.id }),
      activeLoan({ id: 'loan-0005', copyId: 'copy-0007', memberId: GENERAL_MEMBER.id }),
    ]);
    // When: さらに1冊借りようとする
    const result = lendBook(repository, {
      memberId: GENERAL_MEMBER.id,
      bookId: 'book-0001',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: LoanLimitExceeded になる
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('LoanLimitExceeded');
    }
  });

  it('存在しない書籍を指定すると BookNotFound になる', () => {
    // Given: 何も貸出がない
    const repository = createTestRepository();
    // When: 存在しない書籍を借りようとする
    const result = lendBook(repository, {
      memberId: GENERAL_MEMBER.id,
      bookId: 'book-9999',
      now: dateOf(2026, 8, 5),
      loanId: 'loan-new',
    });
    // Then: BookNotFound になる
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('BookNotFound');
    }
  });
});

describe('返却', () => {
  it('期限内に返却すると延滞日数は0日になり、蔵書は貸出可能に戻る', () => {
    // Given: 返却期限が 2026-08-19 の貸出がある
    const repository = createTestRepository([
      activeLoan({
        id: 'loan-0001',
        copyId: 'copy-0004',
        memberId: GENERAL_MEMBER.id,
        loanedOn: '2026-08-05',
        dueOn: '2026-08-19',
      }),
    ]);
    // When: 2026-08-10 に返却する
    const result = returnBook(repository, { loanId: 'loan-0001', now: dateOf(2026, 8, 10) });
    // Then: 返却日が記録され、延滞日数は0日、蔵書は貸出可能になる
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.returnedOn).toBe('2026-08-10');
      expect(calculateOverdueDays(result.value, dateOf(2026, 8, 10))).toBe(0);
    }
    const summary = searchBooks(repository, 'Clean Architecture')[0];
    expect(summary.availableCopies).toBe(1);
  });

  it('返却済みの貸出を再度返却すると AlreadyReturned になる', () => {
    // Given: すでに返却済みの貸出がある
    const repository = createTestRepository([
      activeLoan({
        id: 'loan-0001',
        copyId: 'copy-0004',
        memberId: GENERAL_MEMBER.id,
        returnedOn: '2026-08-10',
      }),
    ]);
    // When: 同じ貸出を返却する
    const result = returnBook(repository, { loanId: 'loan-0001', now: dateOf(2026, 8, 12) });
    // Then: AlreadyReturned になる
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('AlreadyReturned');
    }
  });

  it('存在しない貸出を返却すると LoanNotFound になる', () => {
    // Given: 何も貸出がない
    const repository = createTestRepository();
    // When: 存在しない貸出を返却する
    const result = returnBook(repository, { loanId: 'loan-9999', now: dateOf(2026, 8, 12) });
    // Then: LoanNotFound になる
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe('LoanNotFound');
    }
  });
});

describe('会員の貸出中一覧', () => {
  it('返却済みを除いた貸出が返却期限の昇順で並ぶ', () => {
    // Given: 貸出中2件と返却済み1件がある
    const repository = createTestRepository([
      activeLoan({ id: 'loan-0001', copyId: 'copy-0001', memberId: GENERAL_MEMBER.id, dueOn: '2026-09-03' }),
      activeLoan({ id: 'loan-0002', copyId: 'copy-0004', memberId: GENERAL_MEMBER.id, dueOn: '2026-08-20' }),
      activeLoan({ id: 'loan-0003', copyId: 'copy-0005', memberId: GENERAL_MEMBER.id, returnedOn: '2026-08-10' }),
    ]);
    // When: 貸出中一覧を取得する
    const views = listActiveLoansOfMember(repository, GENERAL_MEMBER.id, dateOf(2026, 8, 18));
    // Then: 2件が返却期限の昇順で並ぶ
    expect(views.map((view) => view.loan.id)).toEqual(['loan-0002', 'loan-0001']);
    expect(views[0].bookTitle).toBe('Clean Architecture');
  });
});
