import type { Book, Copy } from '../domain/book';
import type { Loan } from '../domain/loan';
import type { Member } from '../domain/member';
import type { LibraryData, LibraryRepository } from './types';

export function createInMemoryRepository(data: LibraryData): LibraryRepository {
  const books: Book[] = [...data.books];
  const copies: Copy[] = [...data.copies];
  const members: Member[] = [...data.members];
  let loans: Loan[] = [...data.loans];

  return {
    listBooks: () => books,
    findBook: (bookId) => books.find((book) => book.id === bookId),
    listCopies: (bookId) => copies.filter((copy) => copy.bookId === bookId),
    findCopy: (copyId) => copies.find((copy) => copy.id === copyId),
    listMembers: () => members,
    findMember: (memberId) => members.find((member) => member.id === memberId),
    listLoans: () => loans,
    findLoan: (loanId) => loans.find((loan) => loan.id === loanId),
    saveLoan: (loan) => {
      const index = loans.findIndex((current) => current.id === loan.id);
      if (index === -1) {
        loans = [...loans, loan];
        return;
      }
      loans = loans.map((current) => (current.id === loan.id ? loan : current));
    },
    snapshot: () => ({ books, copies, members, loans }),
  };
}
