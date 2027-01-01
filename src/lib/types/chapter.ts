export interface Chapter {
  id:            string
  name:          string
  chapterNumber: number
  /** Database identity of the exact MediaSource that owns this chapter. */
  sourceId?: string | null
  /** Original source number; unlike chapterNumber, this is never inferred from the title. */
  sourceChapterNumber?: number | null
  sourceOrder:   number
  read:          boolean
  downloaded:    boolean
  bookmarked:    boolean
  pageCount:     number
  pdfSource?:    boolean
  pages?:        string[]
  mangaId:       string
  fetchedAt?:    string
  uploadDate?:   string | null
  realUrl?:      string | null
  lastPageRead?: number
  lastReadAt?:   string
  scanlator?:    string | null
  /** Language of the exact extension/source variant this chapter was fetched from. */
  sourceLanguage?: string | null
  /** Progress returned with this exact persisted chapter, preserving source identity. */
  readingProgress?: { progress: number; completed: boolean } | null
  manga?: {
    id:           string
    title:        string
    thumbnailUrl: string
    inLibrary:    boolean
  } | null
}