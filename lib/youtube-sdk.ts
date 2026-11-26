declare global {
  interface Window {
    onYouTubeIframeAPIReady: (() => void) | undefined
    YT: typeof YT
  }
}
let sdkPromise: Promise<typeof YT> | null = null
export function loadYouTubeSDK(): Promise<typeof YT> {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (sdkPromise) return sdkPromise
  sdkPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.id = 'youtube-iframe-sdk'
    script.async = true
    const cleanup = () => {
      clearTimeout(timeout)
      script.onerror = null
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous
    }
    const fail = () => {
      cleanup()
      script.remove()
      sdkPromise = null
      reject(new Error('No se pudo conectar con el reproductor de YouTube. Comprueba tu conexión y reintenta.'))
    }
    const ready = () => {
      cleanup()
      try { previous?.() } finally { resolve(window.YT) }
    }
    const timeout = setTimeout(fail, 15000)
    window.onYouTubeIframeAPIReady = ready
    script.onerror = fail
    document.head.appendChild(script)
  })
  return sdkPromise
}
