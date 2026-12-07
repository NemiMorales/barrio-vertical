import { useState } from 'react'

/** La hora al entrar a la página. Fija mientras la página está abierta. */
export function useNow(): Date {
  const [now] = useState(() => new Date())
  return now
}
