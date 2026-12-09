/** Share a link with the system share sheet, or copy it when sharing isn't available. */
export async function shareLink(title: string, text: string, hashPath: string): Promise<'shared' | 'copied' | 'failed'> {
  const url = `${window.location.origin}${window.location.pathname}#${hashPath}`
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(`${text}\n${url}`)
    return 'copied'
  } catch {
    return 'failed'
  }
}
