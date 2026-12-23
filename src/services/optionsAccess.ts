import { browser } from 'wxt/browser'
import { sections, type SectionId } from './optionsSections'

export const optionsError = 'Unable to open extension options. Please try again.'

// Only the popup and worker create tabs. Never replace an in-progress session.
export async function openSection(id: SectionId) {
  const section = sections.find(item => item.id === id)
  if (!section) throw Error(optionsError)
  await browser.tabs.create({ url: browser.runtime.getURL('/options.html') + '#' + section.id })
}

// Injected only by the extension, never by the standalone preview.
export async function requestOptions(event: MouseEvent) {
  if (!event.isTrusted) return
  const reply = await browser.runtime.sendMessage({ type: 'options.open' })
  if (reply?.opened !== true) throw Error(optionsError)
}
