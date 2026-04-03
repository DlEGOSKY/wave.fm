// === types/youtube.ts ===

// Respuesta de YouTube Data API v3 para búsqueda de videos
export interface YouTubeSearchResponse {
  kind: string
  etag: string
  nextPageToken?: string
  regionCode?: string
  pageInfo: {
    totalResults: number
    resultsPerPage: number
  }
  items: YouTubeSearchItem[]
}

export interface YouTubeSearchItem {
  kind: string
  etag: string
  id: {
    kind: string
    videoId: string
  }
  snippet: YouTubeSnippet
}

// Respuesta de videos.list — incluye contentDetails con duración
export interface YouTubeVideoResponse {
  kind: string
  etag: string
  items: YouTubeVideoItem[]
}

export interface YouTubeVideoItem {
  kind: string
  etag: string
  id: string
  snippet: YouTubeSnippet
  contentDetails: {
    duration: string   // formato ISO 8601: PT3M22S — se parsea con parseDuration
  }
}

export interface YouTubeSnippet {
  publishedAt: string
  channelId: string
  title: string
  description: string
  thumbnails: {
    default: YouTubeThumbnail
    medium: YouTubeThumbnail
    high: YouTubeThumbnail
    standard?: YouTubeThumbnail
    maxres?: YouTubeThumbnail
  }
  channelTitle: string
  liveBroadcastContent: string
}

export interface YouTubeThumbnail {
  url: string
  width: number
  height: number
}
