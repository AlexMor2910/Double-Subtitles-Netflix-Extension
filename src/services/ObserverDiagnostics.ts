import { rejectionCounts, type ObservationDiagnostic } from './SubtitleObservation'

export function emptyCounts() {
  return {
    ...rejectionCounts,
    'request completed': 0, 'policy checked': 0, 'response matched': 0, 'context rejected': 0,
    'body unavailable': 0, 'metadata parse failed': 0, 'track unidentified': 0, 'observation failed': 0, 'registration declined': 0,
  }
}

export interface ObserverPulse {
  type: 'subtitle-observer-status'
  epoch?: string
  initialized: boolean
  failed: boolean
  counts: ReturnType<typeof emptyCounts>
}

export interface ObserverReply {
  enabled: boolean
  epoch: string
}

export function panelState() {
  return { connected: false, initialized: false, failed: false, confirmed: false, counts: emptyCounts(), parseFailures: 0, registered: 0 }
}

// A pulse works even before the first matching request. Only an enabled, acknowledged
// epoch gets a network listener. Removing it also cancels outstanding reads.
export function startObserverBridge(send: (pulse: ObserverPulse) => Promise<ObserverReply | undefined>, subscribe: (epoch: string, report: (event: ObservationDiagnostic) => void) => () => void) {
  let stop: (() => void) | undefined
  let epoch: string | undefined
  let counts = emptyCounts()
  let closed = false
  let busy = false
  let failed = false

  function reset() {
    stop?.()
    stop = undefined
    epoch = undefined
    failed = false
    counts = emptyCounts()
  }

  function report(event: ObservationDiagnostic) {
    if (event !== 'registration accepted') counts[event]++
    if (event !== 'request completed' && event !== 'policy checked' && !(event in rejectionCounts)) console.debug('[Bilingual subtitles]', event)
  }

  async function pulse() {
    if (busy || closed) return
    busy = true
    try {
      const reply = await send({ type: 'subtitle-observer-status', epoch, initialized: !!stop, failed, counts: { ...counts } })
      if (closed) return
      if (!reply?.enabled || !reply.epoch) {
        reset()
      } else if (epoch !== reply.epoch) {
        reset()
        epoch = reply.epoch
        try {
          stop = subscribe(epoch, report)
          console.debug('[Bilingual subtitles] listener registered')
        } catch {
          failed = true
          console.debug('[Bilingual subtitles] listener initialization failed')
        }
      }
    } catch {
      reset()
    } finally {
      busy = false
    }
  }

  const timer = window.setInterval(pulse, 1000)
  void pulse()
  return () => {
    closed = true
    window.clearInterval(timer)
    reset()
  }
}
