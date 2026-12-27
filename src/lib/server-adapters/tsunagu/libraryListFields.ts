const LIST_ITEM_FIELDS = `
	id extensionId extensionName externalId contentType title inLibrary
	thumbnailUrl status extensionRemovedAt addedAt sourceName
	unreadCount bookmarkCount: bookmarkedCount downloadCount: downloadedCount chapterCount
	metadata { coverUrl }
	trackLinks {
		id mediaId trackerKey remoteId title url
		status statusName lastChapterRead totalChapters score
	}
	folders { id }
`

/** Latest-chapter metadata is expensive across large libraries; request it only
 * while at least one tab uses the latest-uploaded sort.
 */
export function buildLibraryListFields(includeLatestChapter = false): string {
	return includeLatestChapter
		? LIST_ITEM_FIELDS + "\n\tlatestChapter { number uploadedAt }"
		: LIST_ITEM_FIELDS
}
