import type { RegisteredSubtitleProvider } from './RegisteredSubtitleProvider'
import type { ObservationContext, RegisterObservedSubtitle } from './SubtitleObservation'
import type { ObserverPulse, ObserverReply, panelState } from './ObserverDiagnostics'

interface RegistrationSender {
  id?: string
  url?: string
}

export function createSubtitleRegistrationSession(provider: RegisteredSubtitleProvider, extensionId: string, devtoolsUrl: string, origin: string, readCurrentContent: () => string | null | undefined, report: (event: string) => void) {
  let context: ObservationContext | undefined

  function activate(contentId: string | null): void {
    context = contentId === null ? undefined : { origin, contentId, epoch: crypto.randomUUID() }
    provider.activate(contentId)
  }

  function receive(message: unknown, sender: RegistrationSender, diagnostics?: ReturnType<typeof panelState>, enabled = true): ObservationContext | ObserverReply | boolean | undefined {
    if (sender.id !== extensionId || sender.url !== devtoolsUrl
        || !context || readCurrentContent() !== context.contentId
        || !message || typeof message !== 'object' || !('type' in message)) return

    if (message.type === 'subtitle-observer-status' && diagnostics) {
      const pulse = message as ObserverPulse
      diagnostics.connected = true
      diagnostics.confirmed = enabled && pulse.epoch === context.epoch
      diagnostics.initialized = diagnostics.confirmed && pulse.initialized === true
      diagnostics.failed = diagnostics.confirmed && pulse.failed === true
      if (diagnostics.initialized) diagnostics.counts = pulse.counts
      return { enabled, epoch: context.epoch }
    }
    if (!enabled) return false
    if (message.type === 'subtitle-observation-context') return context
    if (message.type !== 'register-observed-subtitle') return
    const { track, xml, epoch } = message as RegisterObservedSubtitle
    if (epoch !== context.epoch) {
      report('stale registration rejected')
      return false
    }
    return typeof xml === 'string'
      && track?.contentId === context.contentId && typeof track.languageCode === 'string'
      && ['regular', 'cc', 'sdh', 'forced'].includes(track.captionType)
      && (track.sourceTrackId === undefined || (typeof track.sourceTrackId === 'string' && track.sourceTrackId.length > 0 && track.sourceTrackId.length <= 256))
      && provider.register(track, xml)
  }

  return { activate, receive }
}
