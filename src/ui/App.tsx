import { useMemo } from 'react';
import { fromDateOnly } from '../lib/date';
import { MEMBER_TYPE_LABEL } from '../domain/member';
import { listActiveLoansOfMember } from '../service/loanService';
import { searchBooks } from '../service/searchService';
import { BookList } from './BookList';
import { LoanPanel } from './LoanPanel';
import { useLibrary } from './hooks/useLibrary';

export function App() {
  const { state, dispatch, repository } = useLibrary();
  const now = useMemo(() => fromDateOnly(state.currentDate), [state.currentDate]);

  const summaries = useMemo(
    () => searchBooks(repository, state.keyword),
    [repository, state.keyword],
  );
  const loans = useMemo(
    () => listActiveLoansOfMember(repository, state.currentMemberId, now),
    [repository, state.currentMemberId, now],
  );
  const member = repository.findMember(state.currentMemberId);

  return (
    <div className="app">
      <header className="app-header">
        <h1>社内図書室 貸出管理</h1>

        <div className="controls">
          <label className="field">
            <span className="field-label">操作する会員</span>
            <select
              value={state.currentMemberId}
              onChange={(event) => dispatch({ type: 'selectMember', memberId: event.target.value })}
            >
              {repository.listMembers().map((each) => (
                <option key={each.id} value={each.id}>
                  {each.name}（{MEMBER_TYPE_LABEL[each.type]}）
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">現在日</span>
            <input
              type="date"
              value={state.currentDate}
              onChange={(event) => dispatch({ type: 'changeCurrentDate', date: event.target.value })}
            />
          </label>

          <button type="button" className="ghost" onClick={() => dispatch({ type: 'resetData' })}>
            データを初期化
          </button>
        </div>
      </header>

      {state.notice === null ? null : (
        <div className={`notice ${state.notice.kind}`} role="status">
          <span>{state.notice.text}</span>
          <button type="button" className="ghost" onClick={() => dispatch({ type: 'dismissNotice' })}>
            閉じる
          </button>
        </div>
      )}

      <main className="layout">
        <BookList
          keyword={state.keyword}
          summaries={summaries}
          onChangeKeyword={(keyword) => dispatch({ type: 'changeKeyword', keyword })}
          onLend={(bookId) =>
            dispatch({ type: 'lendBook', bookId, loanId: crypto.randomUUID(), now })
          }
        />
        <LoanPanel
          member={member}
          loans={loans}
          onReturn={(loanId) => dispatch({ type: 'returnBook', loanId, now })}
        />
      </main>
    </div>
  );
}
