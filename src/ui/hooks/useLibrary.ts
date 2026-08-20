import { useEffect, useMemo, useReducer } from 'react';
import type { DomainError } from '../../domain/errors';
import { createInMemoryRepository } from '../../repository/inMemory';
import { loadData, saveData } from '../../repository/storage';
import type { LibraryData, LibraryRepository } from '../../repository/types';
import { createSeedData, DEFAULT_CURRENT_DATE } from '../../fixtures/seed';
import type { DateOnly } from '../../lib/date';
import { lendBook, returnBook } from '../../service/loanService';

export interface Notice {
  readonly kind: 'info' | 'error';
  readonly text: string;
}

export interface LibraryState {
  readonly data: LibraryData;
  readonly currentMemberId: string;
  readonly currentDate: DateOnly;
  readonly keyword: string;
  readonly notice: Notice | null;
}

export type LibraryAction =
  | { type: 'selectMember'; memberId: string }
  | { type: 'changeCurrentDate'; date: DateOnly }
  | { type: 'changeKeyword'; keyword: string }
  | { type: 'lendBook'; bookId: string; loanId: string; now: Date }
  | { type: 'returnBook'; loanId: string; now: Date }
  | { type: 'dismissNotice' }
  | { type: 'resetData' };

function initialState(): LibraryState {
  const data = loadData() ?? createSeedData();
  return {
    data,
    currentMemberId: data.members[0]?.id ?? '',
    currentDate: DEFAULT_CURRENT_DATE,
    keyword: '',
    notice: null,
  };
}

function errorNotice(error: DomainError): Notice {
  return { kind: 'error', text: error.message };
}

/** 状態の更新は必ずこの reducer のアクション経由で行う。 */
export function libraryReducer(state: LibraryState, action: LibraryAction): LibraryState {
  switch (action.type) {
    case 'selectMember':
      return { ...state, currentMemberId: action.memberId, notice: null };

    case 'changeCurrentDate':
      return { ...state, currentDate: action.date };

    case 'changeKeyword':
      return { ...state, keyword: action.keyword };

    case 'lendBook': {
      const repository = createInMemoryRepository(state.data);
      const result = lendBook(repository, {
        memberId: state.currentMemberId,
        bookId: action.bookId,
        now: action.now,
        loanId: action.loanId,
      });
      if (!result.ok) {
        return { ...state, notice: errorNotice(result.error) };
      }
      const title = repository.findBook(action.bookId)?.title ?? '';
      return {
        ...state,
        data: repository.snapshot(),
        notice: { kind: 'info', text: `「${title}」を貸し出しました。` },
      };
    }

    case 'returnBook': {
      const repository = createInMemoryRepository(state.data);
      const result = returnBook(repository, { loanId: action.loanId, now: action.now });
      if (!result.ok) {
        return { ...state, notice: errorNotice(result.error) };
      }
      return {
        ...state,
        data: repository.snapshot(),
        notice: { kind: 'info', text: '返却しました。' },
      };
    }

    case 'dismissNotice':
      return { ...state, notice: null };

    case 'resetData': {
      const data = createSeedData();
      return {
        data,
        currentMemberId: data.members[0]?.id ?? '',
        currentDate: DEFAULT_CURRENT_DATE,
        keyword: '',
        notice: { kind: 'info', text: 'データを初期状態に戻しました。' },
      };
    }

    default:
      return state;
  }
}

export interface UseLibraryResult {
  readonly state: LibraryState;
  readonly dispatch: React.Dispatch<LibraryAction>;
  readonly repository: LibraryRepository;
}

export function useLibrary(): UseLibraryResult {
  const [state, dispatch] = useReducer(libraryReducer, undefined, initialState);

  useEffect(() => {
    saveData(state.data);
  }, [state.data]);

  const repository = useMemo(() => createInMemoryRepository(state.data), [state.data]);

  return { state, dispatch, repository };
}
