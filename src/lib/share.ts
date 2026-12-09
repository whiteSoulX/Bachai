/** Share a link with the system share sheet, or copy it when sharing isn't available. */
export async function shareLink(title: string, text: string, hashPath: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const url = `${window.location.origin}${window.location.pathname}#${hashPath}`
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url })
      return 'shared'
    } catch (e) {
      // The person closed the share sheet: not an error worth showing.
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled'
    }
  }
  const body = `${text}\n${url}`
  try {
    await navigator.clipboard.writeText(body)
    return 'copied'
  } catch {
    return legacyCopy(body) ? 'copied' : 'failed'
  }
}

/** Older in-app browsers block the Clipboard API; a hidden textarea still works there. */
function legacyCopy(value: string): boolean {
  try {
    const el = document.createElement('textarea')
    el.value = value
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  } catch {
    return false
  }
}
