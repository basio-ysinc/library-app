export interface Book {
  readonly id: string;
  readonly isbn: string;
  readonly title: string;
  readonly author: string;
  readonly publisher: string;
}

/** 書籍の現物1冊。 */
export interface Copy {
  readonly id: string;
  readonly bookId: string;
}

/** 貸出可能な蔵書のうち、蔵書IDの昇順で最も小さいものを選ぶ。 */
export function pickCopyToLend(copies: readonly Copy[], lentCopyIds: ReadonlySet<string>): Copy | undefined {
  return [...copies]
    .filter((copy) => !lentCopyIds.has(copy.id))
    .sort((a, b) => a.id.localeCompare(b.id))[0];
}
