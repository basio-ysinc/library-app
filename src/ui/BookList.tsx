import type { BookSummary } from '../service/searchService';

interface Props {
  readonly keyword: string;
  readonly summaries: readonly BookSummary[];
  readonly onChangeKeyword: (keyword: string) => void;
  readonly onLend: (bookId: string) => void;
}

export function BookList({ keyword, summaries, onChangeKeyword, onLend }: Props) {
  return (
    <section className="panel">
      <h2>蔵書検索</h2>

      <label className="field">
        <span className="field-label">タイトルで検索</span>
        <input
          type="search"
          value={keyword}
          placeholder="例: リーダブル"
          onChange={(event) => onChangeKeyword(event.target.value)}
        />
      </label>

      {summaries.length === 0 ? (
        <p className="empty">該当する書籍がありません。検索語を変えてください。</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>タイトル</th>
              <th>著者</th>
              <th className="numeric">蔵書</th>
              <th className="numeric">貸出可能</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {summaries.map(({ book, totalCopies, availableCopies }) => (
              <tr key={book.id}>
                <td>{book.title}</td>
                <td className="muted">{book.author}</td>
                <td className="numeric">{totalCopies}</td>
                <td className="numeric">{availableCopies}</td>
                <td>
                  <button type="button" disabled={availableCopies === 0} onClick={() => onLend(book.id)}>
                    借りる
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
