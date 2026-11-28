// The official event is newer than @types/youtube 0.0.50.
declare namespace YT {
  interface Events { onAutoplayBlocked?: (event: PlayerEvent) => void }
}
