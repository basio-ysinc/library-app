import { describe, expect, it } from 'vitest';
import { calculateDueOn, calculateOverdueDays } from '../src/domain/loan';
import { GENERAL_MEMBER, STUDENT_MEMBER, activeLoan, dateOf } from './helpers';

describe('返却期限の算出', () => {
  it('一般会員は貸出日から14日後が返却期限になる', () => {
    // Given: 一般会員である
    // When: 2026-08-05 に借りる
    const dueOn = calculateDueOn('2026-08-05', GENERAL_MEMBER);
    // Then: 返却期限は 2026-08-19 になる
    expect(dueOn).toBe('2026-08-19');
  });

  it('学生会員は貸出日から21日後が返却期限になる', () => {
    // Given: 学生会員である
    // When: 2026-08-05 に借りる
    const dueOn = calculateDueOn('2026-08-05', STUDENT_MEMBER);
    // Then: 返却期限は 2026-08-26 になる
    expect(dueOn).toBe('2026-08-26');
  });

  it('月をまたぐ場合も日数で算出される', () => {
    // Given: 一般会員である
    // When: 2026-08-25 に借りる
    const dueOn = calculateDueOn('2026-08-25', GENERAL_MEMBER);
    // Then: 返却期限は 2026-09-08 になる
    expect(dueOn).toBe('2026-09-08');
  });
});

describe('延滞日数の算出', () => {
  it('返却期限の当日に返却した場合は0日になる', () => {
    // Given: 返却期限が 2026-08-01 の貸出がある
    const loan = activeLoan({
      id: 'loan-0001',
      copyId: 'copy-0001',
      memberId: GENERAL_MEMBER.id,
      dueOn: '2026-08-01',
      returnedOn: '2026-08-01',
    });
    // When: 延滞日数を求める
    const days = calculateOverdueDays(loan, dateOf(2026, 8, 10));
    // Then: 0日になる
    expect(days).toBe(0);
  });

  it('返却期限より前に返却した場合は0日になる', () => {
    // Given: 返却期限が 2026-08-19 の貸出を 2026-08-10 に返却した
    const loan = activeLoan({
      id: 'loan-0002',
      copyId: 'copy-0001',
      memberId: GENERAL_MEMBER.id,
      dueOn: '2026-08-19',
      returnedOn: '2026-08-10',
    });
    // When: 延滞日数を求める
    const days = calculateOverdueDays(loan, dateOf(2026, 8, 20));
    // Then: 0日になる
    expect(days).toBe(0);
  });

  it('返却済みの場合は返却日を基準に算出される', () => {
    // Given: 返却期限が 2026-08-01 の貸出を 2026-08-05 に返却した
    const loan = activeLoan({
      id: 'loan-0003',
      copyId: 'copy-0001',
      memberId: GENERAL_MEMBER.id,
      dueOn: '2026-08-01',
      returnedOn: '2026-08-05',
    });
    // When: 現在日が 2026-08-20 の時点で延滞日数を求める
    const days = calculateOverdueDays(loan, dateOf(2026, 8, 20));
    // Then: 返却日を基準に4日になる
    expect(days).toBe(4);
  });

  it('未返却の場合は現在日を基準に算出される', () => {
    // Given: 返却期限が 2026-08-01 の未返却の貸出がある
    const loan = activeLoan({
      id: 'loan-0004',
      copyId: 'copy-0001',
      memberId: GENERAL_MEMBER.id,
      dueOn: '2026-08-01',
    });
    // When: 現在日が 2026-08-05 の時点で延滞日数を求める
    const days = calculateOverdueDays(loan, dateOf(2026, 8, 5));
    // Then: 4日になる
    expect(days).toBe(4);
  });
});
