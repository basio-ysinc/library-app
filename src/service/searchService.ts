import type { Book } from '../domain/book';
import { isReturned } from '../domain/loan';
import type { LibraryRepository } from '../repository/types';

export interface BookSummary {
  readonly book: Book;
  readonly totalCopies: number;
  readonly availableCopies: number;
}

/**
 * タイトルの部分一致で書籍を検索する。
 * 検索対象はタイトルのみ。英字の大文字小文字は区別しない。
 * 検索語が空の場合は全書籍を返す。
 */
export function searchBooks(repository: LibraryRepository, keyword: string): readonly BookSummary[] {
  const normalized = keyword.trim().toLowerCase();
  const lentCopyIds = new Set(
    repository
      .listLoans()
      .filter((loan) => !isReturned(loan))
      .map((loan) => loan.copyId),
  );

  return repository
    .listBooks()
    .filter((book) => normalized === '' || book.title.toLowerCase().includes(normalized))
    .map((book) => {
      const copies = repository.listCopies(book.id);
      return {
        book,
        totalCopies: copies.length,
        availableCopies: copies.filter((copy) => !lentCopyIds.has(copy.id)).length,
      };
    });
}
