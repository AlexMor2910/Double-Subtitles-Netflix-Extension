import { shallowRef } from 'vue'
import { maxLocalBytes, parseTTML } from './TTMLParser'
import type { SubtitleTrack } from '../types/subtitles'
import type { AvailableSubtitleTrack, SubtitleProvider } from './SubtitleProvider'

type TrackSlot = 0 | 1

interface LocalTrack {
  track: SubtitleTrack
  filename: string
}

interface TrackSelection {
  loaded?: LocalTrack
  error?: string
  selectedId?: string
  loading?: boolean
}

export function useLocalSubtitleTracks(provider?: SubtitleProvider) {
  const selections = shallowRef<[TrackSelection, TrackSelection]>([{}, {}])
  const catalog = shallowRef<{
    tracks: readonly AvailableSubtitleTrack[]
    loading: boolean
    error?: string
  }>({ tracks: [], loading: false })
  const pending: [AbortController?, AbortController?] = []
  let discovery: AbortController | undefined
  let contentId: string | null = null

  function setSelection(slot: TrackSlot, selection: TrackSelection): void {
    const next = [...selections.value] as [TrackSelection, TrackSelection]
    next[slot] = selection
    selections.value = next
  }

  async function load(slot: TrackSlot, file: Pick<File, 'name' | 'text'> & Partial<Pick<File, 'size' | 'arrayBuffer'>>): Promise<void> {
    pending[slot]?.abort()
    const request = new AbortController()
    pending[slot] = request
    const previous = selections.value[slot]
    setSelection(slot, { loaded: previous.loaded, loading: true })

    try {
      if (file.size !== undefined && file.size > maxLocalBytes) throw new Error('Subtitle file exceeds 8 MiB.')
      const xml = file.arrayBuffer
        ? new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
        : await file.text()
      if (request.signal.aborted) return
      setSelection(slot, { loaded: { filename: file.name, track: parseTTML(xml) } })
    } catch (error) {
      if (request.signal.aborted) return
      setSelection(slot, {
        loaded: previous.loaded,
        selectedId: previous.loaded ? previous.selectedId : undefined,
        error: error instanceof Error ? error.message : 'Could not load the subtitle file.',
      })
    } finally {
      if (pending[slot] === request) pending[slot] = undefined
    }
  }

  async function select(slot: TrackSlot, selectedId: string): Promise<void> {
    pending[slot]?.abort()
    pending[slot] = undefined
    if (!selectedId) {
      setSelection(slot, {})
      return
    }

    const metadata = catalog.value.tracks.find(track => track.id === selectedId)
    if (!provider || !metadata) {
      setSelection(slot, { selectedId, error: 'Subtitle track is unavailable.' })
      return
    }

    const request = new AbortController()
    pending[slot] = request
    setSelection(slot, { selectedId, loading: true })
    try {
      const xml = await provider.load(metadata, request.signal)
      if (request.signal.aborted) return
      try {
        const track = { ...parseTTML(xml), languageCode: metadata.languageCode }
        setSelection(slot, { selectedId, loaded: { filename: metadata.label, track } })
      } catch {
        setSelection(slot, { selectedId, error: 'The provider returned invalid TTML.' })
      }
    } catch {
      if (!request.signal.aborted) setSelection(slot, { selectedId, error: 'Could not load the selected subtitle track.' })
    } finally {
      if (pending[slot] === request) pending[slot] = undefined
    }
  }

  function cancelLoads(): void {
    for (const request of pending) request?.abort()
    pending[0] = pending[1] = undefined
  }

  function swap(): void {
    const [first, second] = selections.value
    cancelLoads()
    selections.value = [{ ...second, loading: false }, { ...first, loading: false }]
    if (second.loading && second.selectedId) void select(0, second.selectedId)
    if (first.loading && first.selectedId) void select(1, first.selectedId)
  }

  function clear(): void {
    cancelLoads()
    selections.value = [{}, {}]
  }

  async function refreshCatalog(): Promise<void> {
    const nextContent = contentId
    discovery?.abort()
    if (!provider || nextContent === null) return

    const request = new AbortController()
    discovery = request
    catalog.value = { tracks: catalog.value.tracks, loading: true }
    try {
      const tracks = await provider.discover(nextContent, request.signal)
      if (!request.signal.aborted) {
        catalog.value = { tracks: tracks.filter(track => track.contentId === nextContent), loading: false }
      }
    } catch {
      if (!request.signal.aborted) catalog.value = { tracks: catalog.value.tracks, loading: false, error: 'Could not discover subtitle tracks.' }
    } finally {
      if (discovery === request) discovery = undefined
    }
  }

  const unsubscribe = provider?.subscribe?.(() => { void refreshCatalog() })

  async function setContent(nextContent: string | null): Promise<void> {
    if (nextContent === contentId) return
    clear()
    contentId = nextContent
    catalog.value = { tracks: [], loading: false }
    await refreshCatalog()
  }

  function dispose(): void {
    unsubscribe?.()
    discovery?.abort()
    clear()
  }

  return { selections, catalog, load, select, setContent, swap, clear, dispose }
}
