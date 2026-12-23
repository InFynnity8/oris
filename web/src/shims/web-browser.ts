export async function openBrowserAsync(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
  return { type: 'opened' as const };
}

export async function dismissBrowser() {}

export function maybeCompleteAuthSession() {
  return { type: 'failed' as const };
}
