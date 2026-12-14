import { shallowRef } from 'vue'
import { parseTTML } from './TTMLParser'
import type { SubtitleTrack } from '../types/subtitles'

type TrackSlot = 0 | 1

interface LocalTrack {
  track: SubtitleTrack
  filename: string
}

interface TrackSelection {
  loaded?: LocalTrack
  error?: string
}

export function useLocalSubtitleTracks() {
  const selections = shallowRef<[TrackSelection, TrackSelection]>([{}, {}])
  const pending: [symbol?, symbol?] = []

  function setSelection(slot: TrackSlot, selection: TrackSelection): void {
    const next = [...selections.value] as [TrackSelection, TrackSelection]
    next[slot] = selection
    selections.value = next
  }

  async function load(slot: TrackSlot, file: Pick<File, 'name' | 'text'>): Promise<void> {
    const request = Symbol()
    pending[slot] = request
    const { loaded } = selections.value[slot]
    setSelection(slot, { loaded })

    try {
      const xml = await file.text()
      if (pending[slot] !== request) return
      setSelection(slot, { loaded: { filename: file.name, track: parseTTML(xml) } })
    } catch (error) {
      if (pending[slot] !== request) return
      setSelection(slot, { loaded, error: error instanceof Error ? error.message : 'Could not load the subtitle file.' })
    } finally {
      if (pending[slot] === request) pending[slot] = undefined
    }
  }

  function swap(): void {
    const [first, second] = selections.value
    pending[0] = pending[1] = undefined
    selections.value = [second, first]
  }

  function clear(): void {
    pending[0] = pending[1] = undefined
    selections.value = [{}, {}]
  }

  return { selections, load, swap, clear }
}
