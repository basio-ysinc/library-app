import type { Book, Copy } from '../domain/book';
import type { Loan } from '../domain/loan';
import type { Member } from '../domain/member';
import type { DateOnly } from '../lib/date';
import type { LibraryData } from '../repository/types';

/** デモ用の既定の現在日。画面から変更できる。 */
export const DEFAULT_CURRENT_DATE: DateOnly = '2026-08-29';

interface BookSeed {
  readonly title: string;
  readonly author: string;
  readonly publisher: string;
  readonly isbn: string;
  readonly copyCount: number;
}

const BOOK_SEEDS: readonly BookSeed[] = [
  { title: 'リーダブルコード', author: 'Dustin Boswell', publisher: 'オライリー・ジャパン', isbn: '9784873115658', copyCount: 2 },
  { title: 'Clean Architecture', author: 'Robert C. Martin', publisher: 'KADOKAWA', isbn: '9784048930659', copyCount: 1 },
  { title: 'テスト駆動開発', author: 'Kent Beck', publisher: 'オーム社', isbn: '9784274217883', copyCount: 3 },
  { title: 'リファクタリング 第2版', author: 'Martin Fowler', publisher: 'オーム社', isbn: '9784274224546', copyCount: 2 },
  { title: 'エリック・エヴァンスのドメイン駆動設計', author: 'Eric Evans', publisher: '翔泳社', isbn: '9784798121963', copyCount: 1 },
  { title: '達人プログラマー 第2版', author: 'David Thomas', publisher: 'オーム社', isbn: '9784274226298', copyCount: 2 },
  { title: 'Team Topologies', author: 'Matthew Skelton', publisher: '日本能率協会', isbn: '9784820729631', copyCount: 1 },
  { title: 'SQLアンチパターン', author: 'Bill Karwin', publisher: 'オライリー・ジャパン', isbn: '9784873115894', copyCount: 2 },
  { title: 'Webを支える技術', author: '山本陽平', publisher: '技術評論社', isbn: '9784774142043', copyCount: 1 },
  { title: 'プログラマが知るべき97のこと', author: 'Kevlin Henney', publisher: 'オライリー・ジャパン', isbn: '9784873114798', copyCount: 1 },
  { title: 'Clean Agile', author: 'Robert C. Martin', publisher: 'ドワンゴ', isbn: '9784048930741', copyCount: 1 },
  { title: 'マイクロサービスアーキテクチャ 第2版', author: 'Sam Newman', publisher: 'オライリー・ジャパン', isbn: '9784814400010', copyCount: 1 },
  { title: 'アジャイルサムライ', author: 'Jonathan Rasmusson', publisher: 'オーム社', isbn: '9784274068560', copyCount: 2 },
  { title: '人月の神話', author: 'Frederick P. Brooks', publisher: '丸善出版', isbn: '9784621066089', copyCount: 1 },
  { title: 'オブジェクト指向設計実践ガイド', author: 'Sandi Metz', publisher: '技術評論社', isbn: '9784774173276', copyCount: 1 },
  { title: 'データ指向アプリケーションデザイン', author: 'Martin Kleppmann', publisher: 'オライリー・ジャパン', isbn: '9784873118703', copyCount: 1 },
  { title: 'テスト自動化の教科書', author: '末村拓也', publisher: '翔泳社', isbn: '9784798172361', copyCount: 1 },
  { title: 'プログラミングTypeScript', author: 'Boris Cherny', publisher: 'オライリー・ジャパン', isbn: '9784873119045', copyCount: 2 },
  { title: 'Reactハンズオンラーニング 第2版', author: 'Alex Banks', publisher: 'オライリー・ジャパン', isbn: '9784873119380', copyCount: 2 },
  { title: '実践Vim', author: 'Drew Neil', publisher: 'KADOKAWA', isbn: '9784048695879', copyCount: 1 },
];

function buildCatalog(): { books: Book[]; copies: Copy[] } {
  const books: Book[] = [];
  const copies: Copy[] = [];
  let copyNumber = 1;

  BOOK_SEEDS.forEach((seed, index) => {
    const bookId = `book-${`${index + 1}`.padStart(4, '0')}`;
    books.push({
      id: bookId,
      isbn: seed.isbn,
      title: seed.title,
      author: seed.author,
      publisher: seed.publisher,
    });
    for (let i = 0; i < seed.copyCount; i += 1) {
      copies.push({ id: `copy-${`${copyNumber}`.padStart(4, '0')}`, bookId });
      copyNumber += 1;
    }
  });

  return { books, copies };
}

const MEMBERS: readonly Member[] = [
  { id: 'member-0001', name: '佐藤 直樹', type: 'general' },
  { id: 'member-0002', name: '鈴木 彩', type: 'student' },
  { id: 'member-0003', name: '高橋 健一', type: 'general' },
  { id: 'member-0004', name: '田中 美咲', type: 'general' },
  { id: 'member-0005', name: '伊藤 亮', type: 'student' },
];

const LOANS: readonly Loan[] = [
  // 通常の貸出中
  { id: 'loan-0001', copyId: 'copy-0001', memberId: 'member-0001', loanedOn: '2026-08-20', dueOn: '2026-09-03', returnedOn: null },
  // 延滞中（既定の現在日から7日超過）
  { id: 'loan-0002', copyId: 'copy-0003', memberId: 'member-0002', loanedOn: '2026-08-01', dueOn: '2026-08-22', returnedOn: null },
  // 返却期限が既定の現在日と同じ日
  { id: 'loan-0003', copyId: 'copy-0004', memberId: 'member-0001', loanedOn: '2026-08-15', dueOn: '2026-08-29', returnedOn: null },
  // 返却済み
  { id: 'loan-0004', copyId: 'copy-0009', memberId: 'member-0003', loanedOn: '2026-07-28', dueOn: '2026-08-11', returnedOn: '2026-08-10' },
  // 「リファクタリング 第2版」の蔵書2冊をすべて貸出中にする
  { id: 'loan-0005', copyId: 'copy-0007', memberId: 'member-0004', loanedOn: '2026-08-25', dueOn: '2026-09-08', returnedOn: null },
  { id: 'loan-0006', copyId: 'copy-0008', memberId: 'member-0005', loanedOn: '2026-08-18', dueOn: '2026-09-08', returnedOn: null },
];

export function createSeedData(): LibraryData {
  const { books, copies } = buildCatalog();
  return { books, copies, members: MEMBERS, loans: LOANS };
}
