import { useEffect, useRef, type ReactElement } from 'react'
import type { Quality } from '../engine/save'
import type { ShotResult } from '../game/game'
import { mountStreetPenaltyGame, type StreetPenaltySession } from '../integration/mountStreetPenaltyGame'
import '../styles/main.css'

export type StreetPenaltyGameProps = {
  quality?: Quality
  className?: string
  onResult?: (result: ShotResult) => void
  onCollect?: (amount: number) => void
  onReady?: (session: StreetPenaltySession) => void
}

/** React adapter for One XS Game. The Three.js session is owned by the component lifecycle. */
export function StreetPenaltyGame({ quality, className, onResult, onCollect, onReady }: StreetPenaltyGameProps): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!rootRef.current) return undefined
    const session = mountStreetPenaltyGame(rootRef.current, { quality, onResult, onCollect })
    onReady?.(session)
    return () => session.destroy()
  }, [onCollect, onReady, onResult, quality])

  return <div ref={rootRef} className={className ?? 'street-penalty-host'} aria-label="Street Penalty Arena" />
}
