package storage

import (
	"path/filepath"
	"testing"

	"novel-notebook/internal/model"
)

func TestJSONStoreLifecycle(t *testing.T) {
	dataPath := filepath.Join(t.TempDir(), "data", "novels.json")
	store, err := NewJSONStore(dataPath)
	if err != nil {
		t.Fatalf("NewJSONStore failed: %v", err)
	}

	if got := store.ListNovels(); len(got) != 0 {
		t.Fatalf("expected 0 novels initially, got %d", len(got))
	}

	novel, err := store.CreateNovel("Langit Senja", "Kisah perjalanan pulang.")
	if err != nil {
		t.Fatalf("CreateNovel failed: %v", err)
	}
	if novel.ID == "" || novel.Title != "Langit Senja" {
		t.Fatalf("unexpected novel created: %+v", novel)
	}

	chapter, err := store.CreateChapter(novel.ID, "Bab 1: Stasiun")
	if err != nil {
		t.Fatalf("CreateChapter failed: %v", err)
	}
	if chapter.ID == "" || chapter.WordCount != 0 {
		t.Fatalf("unexpected chapter created: %+v", chapter)
	}

	content := "# Bab 1\n\nKereta malam berangkat tepat waktu."
	updated, err := store.UpdateChapter(novel.ID, chapter.ID, model.UpdateChapterRequest{
		Content:          &content,
		WritingTimeDelta: 12,
	})
	if err != nil {
		t.Fatalf("UpdateChapter failed: %v", err)
	}
	if updated.WordCount != 8 {
		t.Fatalf("expected wordCount 8, got %d", updated.WordCount)
	}
	if updated.WritingTime != 12 {
		t.Fatalf("expected writingTime 12, got %d", updated.WritingTime)
	}
	if updated.LastActivityAt == "" {
		t.Fatalf("expected lastActivityAt to be populated")
	}

	// Accumulate more writing time without changing content.
	updated2, err := store.UpdateChapter(novel.ID, chapter.ID, model.UpdateChapterRequest{
		WritingTimeDelta: 8,
	})
	if err != nil {
		t.Fatalf("second UpdateChapter failed: %v", err)
	}
	if updated2.WritingTime != 20 {
		t.Fatalf("expected accumulated writingTime 20, got %d", updated2.WritingTime)
	}
	if updated2.Content != content {
		t.Fatalf("expected content preserved, got %q", updated2.Content)
	}

	// Reload from disk to verify persistence.
	reloaded, err := NewJSONStore(dataPath)
	if err != nil {
		t.Fatalf("reload NewJSONStore failed: %v", err)
	}
	gotNovel, err := reloaded.GetNovel(novel.ID)
	if err != nil {
		t.Fatalf("GetNovel after reload failed: %v", err)
	}
	if len(gotNovel.Chapters) != 1 || gotNovel.Chapters[0].WordCount != 8 || gotNovel.Chapters[0].WritingTime != 20 {
		t.Fatalf("persisted chapter mismatch: %+v", gotNovel.Chapters)
	}
}
