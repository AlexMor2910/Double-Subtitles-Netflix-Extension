import { computed, nextTick, ref, shallowRef } from 'vue'
import { dictionaryLanguages, installed, install, recover, removePack, type Active } from '../../src/services/dictionaryStore'

export type Language = keyof typeof dictionaryLanguages

export function packSize(bytes: number) {
  return bytes < 10000 ? bytes.toLocaleString() + ' bytes' : (bytes / 1e6).toFixed(2) + ' MB'
}

const errors = new Map([
  ['Invalid pack header', 'Invalid file format. Choose an original .dict pack.'],
  ['Integrity check failed', 'Integrity check failed. Obtain a fresh copy from a trusted source.'],
  ['Incompatible dictionary version or target', 'Choose a format 1, schema 1 pack with English definitions.'],
  ['Invalid dictionary data', 'Invalid pack metadata or contents. Check the file and try another copy.'],
  ['Unsupported pack language', 'Only German, Spanish and English packs are supported.'],
  ['Wrong pack language', 'The language does not match this card. Choose the matching file.'],
  ['Already installed', 'This version is already installed. Choose a different version.'],
  ['Pack changed. Refresh options.', 'Another window changed this dictionary. Check the refreshed list before trying again.'],
  ['Installation interrupted', 'Operation interrupted. Refresh and try again.'],
])

function explain(error: unknown) {
  if (error instanceof Error || error instanceof DOMException) {
    if (error.name === 'QuotaExceededError' || error.message === 'Insufficient storage quota')
      return 'Insufficient space. Free storage and try again.'
    if (error.name === 'AbortError') return 'Operation interrupted. Refresh and try again.'
    if (error.name === 'SyntaxError') return 'Unreadable pack data. Choose a fresh copy.'
    const message = errors.get(error.message)
    if (message) return message
  }
  return 'Refresh the list and retry. If this continues, reopen Options and check local storage.'
}

export function useDictionaries() {
  const packs = shallowRef<Active[]>([])
  const ready = ref(false)
  const busy = ref(false)
  const failed = ref(false)
  const status = ref('')
  const progress = ref<number>()
  const cards = computed(() => (Object.keys(dictionaryLanguages) as Language[]).map(code => ({
    code, ...dictionaryLanguages[code], pack: packs.value.find(p => p.language === code),
  })))
  const selected = computed(() => cards.value.flatMap(card => card.pack ? [card.pack] : []))

  async function run(action: () => Promise<void>, description: string, success: string, focus?: HTMLElement, failure = 'Dictionary check failed.') {
    if (busy.value) return
    busy.value = true
    failed.value = false
    status.value = description
    let completed = false
    try {
      await action()
      completed = true
    } catch (error) {
      failed.value = true
      status.value = failure + ' ' + explain(error)
    }
    progress.value = undefined
    try {
      packs.value = await installed()
      ready.value = true
      if (completed) status.value = success
    } catch {
      ready.value = false
      failed.value = true
      status.value = (completed ? success : status.value) + ' Could not read installed dictionaries. Refresh to retry.'
    } finally {
      busy.value = false
      await nextTick()
      if (document.activeElement === document.body) focus?.focus()
    }
  }

  function refresh(focus?: HTMLElement) {
    return run(recover, 'Checking local dictionaries', 'Dictionary list refreshed.', focus)
  }

  function manage(code: Language, file: File | undefined, focus: HTMLElement) {
    if (busy.value || !ready.value) return
    const { name, pack } = cards.value.find(card => card.code === code)!
    if (file && !/\.dict$/i.test(file.name)) {
      failed.value = true
      status.value = name + ' requires a .dict file. Choose another file.'
      return
    }
    const operation = file ? pack ? 'Replace' : 'Install' : 'Remove'
    if (pack) {
      const question = operation + ' ' + name + ' (version ' + pack.version.slice(0, 12) + ')' +
        (file ? ' with the selected pack?' : '? Offline lookup for this language will stop.')
      if (!window.confirm(question + '\nSaved vocabulary and review progress will be kept.')) {
        failed.value = false
        status.value = operation + ' cancelled.'
        return
      }
    }
    if (!file) {
      if (pack) return run(() => removePack(code, pack.version), 'Removing ' + name, name + ' removed.', focus, name + ' removal failed.')
      return
    }
    return run(() => install(file, percent => {
      progress.value = percent < 100 ? percent : undefined
      status.value = percent < 100 ? 'Importing ' + name : 'Finalizing ' + name
    }, { language: code, version: pack?.version }), 'Waiting to import or checking ' + name + ' pack…',
    name + (pack ? ' replaced.' : ' installed.'), focus, name + (pack ? ' replacement failed.' : ' installation failed.'))
  }

  void refresh()
  return { cards, selected, busy, ready, failed, status, progress, refresh, manage }
}
