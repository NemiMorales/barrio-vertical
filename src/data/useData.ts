import { useEffect, useState } from 'react'

type State<T> = { status: 'loading' } | { status: 'ok'; data: T } | { status: 'error'; error: unknown }

/** Corre una función async de la capa de datos y devuelve su estado. */
export function useData<T>(load: () => Promise<T>, deps: unknown[]): State<T> {
  const key = JSON.stringify(deps)
  const [result, setResult] = useState<{ key: string; state: State<T> } | null>(null)

  useEffect(() => {
    let alive = true
    load().then(
      (data) => alive && setResult({ key, state: { status: 'ok', data } }),
      (error) => alive && setResult({ key, state: { status: 'error', error } }),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return result && result.key === key ? result.state : { status: 'loading' }
}
