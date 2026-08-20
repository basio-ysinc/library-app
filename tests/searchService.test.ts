import { describe, expect, it } from 'vitest';
import { searchBooks } from '../src/service/searchService';
import { OTHER_MEMBER, activeLoan, createTestRepository } from './helpers';

describe('蔵書検索', () => {
  it('タイトルの部分一致で検索できる', () => {
    // Given: 「リーダブルコード」が登録されている
    const repository = createTestRepository();
    // When: 「リーダブル」で検索する
    const summaries = searchBooks(repository, 'リーダブル');
    // Then: 検索結果に含まれる
    expect(summaries.map((summary) => summary.book.title)).toContain('リーダブルコード');
  });

  it('英字の大文字小文字は区別しない', () => {
    // Given: 「Clean Architecture」が登録されている
    const repository = createTestRepository();
    // When: 「clean」で検索する
    const summaries = searchBooks(repository, 'clean');
    // Then: 検索結果に含まれる
    expect(summaries.map((summary) => summary.book.title)).toContain('Clean Architecture');
  });

  it('著者名は検索対象に含まない', () => {
    // Given: 「リーダブルコード」の著者が Dustin Boswell である
    const repository = createTestRepository();
    // When: 「Boswell」で検索する
    const summaries = searchBooks(repository, 'Boswell');
    // Then: 検索結果は0件になる
    expect(summaries).toHaveLength(0);
  });

  it('検索語が空の場合は全書籍を返す', () => {
    // Given: 3冊の書籍が登録されている
    const repository = createTestRepository();
    // When: 空文字で検索する
    const summaries = searchBooks(repository, '');
    // Then: すべての書籍が返る
    expect(summaries).toHaveLength(3);
  });

  it('総蔵書数と貸出可能冊数が得られる', () => {
    // Given: 蔵書3冊のうち1冊が貸出中である
    const repository = createTestRepository([
      activeLoan({ id: 'loan-0001', copyId: 'copy-0001', memberId: OTHER_MEMBER.id }),
    ]);
    // When: その書籍を検索する
    const summary = searchBooks(repository, 'リーダブル')[0];
    // Then: 総蔵書数3、貸出可能冊数2になる
    expect(summary.totalCopies).toBe(3);
    expect(summary.availableCopies).toBe(2);
  });

  it('返却済みの貸出は貸出可能冊数に影響しない', () => {
    // Given: 貸出が返却済みである
    const repository = createTestRepository([
      activeLoan({ id: 'loan-0001', copyId: 'copy-0001', memberId: OTHER_MEMBER.id, returnedOn: '2026-08-10' }),
    ]);
    // When: その書籍を検索する
    const summary = searchBooks(repository, 'リーダブル')[0];
    // Then: 貸出可能冊数は3になる
    expect(summary.availableCopies).toBe(3);
  });
});
