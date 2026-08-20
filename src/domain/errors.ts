export type DomainErrorCode =
  | 'BookNotFound'
  | 'MemberNotFound'
  | 'LoanNotFound'
  | 'OutOfStock'
  | 'LoanLimitExceeded'
  | 'AlreadyReturned';

export interface DomainError {
  readonly code: DomainErrorCode;
  readonly message: string;
}

const MESSAGES: Record<DomainErrorCode, string> = {
  BookNotFound: '指定された書籍が見つかりません。',
  MemberNotFound: '指定された会員が見つかりません。',
  LoanNotFound: '指定された貸出が見つかりません。',
  OutOfStock: '貸出できる蔵書が残っていません。',
  LoanLimitExceeded: '貸出冊数の上限に達しています。返却してから借りてください。',
  AlreadyReturned: 'この貸出はすでに返却済みです。',
};

export function domainError(code: DomainErrorCode): DomainError {
  return { code, message: MESSAGES[code] };
}
