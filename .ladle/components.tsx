import type { PropsWithChildren } from 'react'

import '../src/styles.css'

export const Provider = ({ children }: PropsWithChildren) => {
  return (
    <div className="app-page">
      <div className="app-frame">{children}</div>
    </div>
  )
}
