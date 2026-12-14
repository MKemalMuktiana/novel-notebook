package model

import (
	"strings"
)

// Chapter represents a single chapter draft within a novel.
type Chapter struct {
	ID             string `json:"id"`
	Title          string `json:"title"`
	Content        string `json:"content"`
	WordCount      int    `json:"wordCount"`
	WritingTime    int64  `json:"writingTime"`
	LastActivityAt string `json:"lastActivityAt,omitempty"`
	UpdatedAt      string `json:"updatedAt"`
}

// Novel represents a novel notebook containing metadata and chapters.
type Novel struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	Synopsis  string    `json:"synopsis"`
	Chapters  []Chapter `json:"chapters"`
	CreatedAt string    `json:"createdAt"`
	UpdatedAt string    `json:"updatedAt"`
}

// CreateNovelRequest is the payload for creating a new novel.
type CreateNovelRequest struct {
	Title    string `json:"title"`
	Synopsis string `json:"synopsis"`
}

// CreateChapterRequest is the payload for creating a new chapter.
type CreateChapterRequest struct {
	Title string `json:"title"`
}

// UpdateChapterRequest is the payload for updating a chapter draft or title.
type UpdateChapterRequest struct {
	Title            *string `json:"title,omitempty"`
	Content          *string `json:"content,omitempty"`
	WritingTimeDelta int64   `json:"writingTimeDelta,omitempty"`
	LastActivityAt   string  `json:"lastActivityAt,omitempty"`
}

// CountWords counts whitespace-separated words in a markdown string.
func CountWords(content string) int {
	if strings.TrimSpace(content) == "" {
		return 0
	}
	return len(strings.Fields(content))
}
