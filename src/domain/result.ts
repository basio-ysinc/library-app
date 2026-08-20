/**
 * ドメイン層およびサービス層の戻り値を表す型。
 * 失敗を戻り値で表現するため、これらの層では例外を送出しない。
 */
export type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
