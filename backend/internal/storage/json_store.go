package storage

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"novel-notebook/internal/model"
)

var (
	ErrNovelNotFound   = errors.New("novel not found")
	ErrChapterNotFound = errors.New("chapter not found")
	ErrInvalidInput    = errors.New("invalid input")
)

type fileSchema struct {
	Novels []model.Novel `json:"novels"`
}

// JSONStore persists novels and chapters to a single JSON file on disk.
type JSONStore struct {
	mu       sync.RWMutex
	filePath string
	novels   []model.Novel
}

// NewJSONStore loads an existing JSON file or initializes a new store at filePath.
func NewJSONStore(filePath string) (*JSONStore, error) {
	store := &JSONStore{
		filePath: filePath,
		novels:   []model.Novel{},
	}

	if err := store.load(); err != nil {
		return nil, err
	}

	return store, nil
}

func (s *JSONStore) load() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	dir := filepath.Dir(s.filePath)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return fmt.Errorf("create data directory: %w", err)
	}

	data, err := os.ReadFile(s.filePath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			s.novels = []model.Novel{}
			return s.saveLocked()
		}
		return fmt.Errorf("read storage file: %w", err)
	}

	if len(strings.TrimSpace(string(data))) == 0 {
		s.novels = []model.Novel{}
		return nil
	}

	var parsed fileSchema
	if err := json.Unmarshal(data, &parsed); err != nil {
		return fmt.Errorf("parse storage file: %w", err)
	}

	if parsed.Novels == nil {
		parsed.Novels = []model.Novel{}
	}
	for i := range parsed.Novels {
		if parsed.Novels[i].Chapters == nil {
			parsed.Novels[i].Chapters = []model.Chapter{}
		}
	}

	s.novels = parsed.Novels
	return nil
}

func (s *JSONStore) saveLocked() error {
	payload := fileSchema{Novels: s.novels}
	data, err := json.MarshalIndent(payload, "", "  ")
	if err != nil {
		return fmt.Errorf("marshal novels: %w", err)
	}
	data = append(data, '\n')

	dir := filepath.Dir(s.filePath)
	tmpFile, err := os.CreateTemp(dir, "novels-*.tmp")
	if err != nil {
		return fmt.Errorf("create temp file: %w", err)
	}
	tmpPath := tmpFile.Name()

	if _, err := tmpFile.Write(data); err != nil {
		_ = tmpFile.Close()
		_ = os.Remove(tmpPath)
		return fmt.Errorf("write temp file: %w", err)
	}
	if err := tmpFile.Close(); err != nil {
		_ = os.Remove(tmpPath)
		return fmt.Errorf("close temp file: %w", err)
	}

	if err := os.Rename(tmpPath, s.filePath); err != nil {
		_ = os.Remove(tmpPath)
		return fmt.Errorf("replace storage file: %w", err)
	}
	return nil
}

// ListNovels returns copies of all stored novels.
func (s *JSONStore) ListNovels() []model.Novel {
	s.mu.RLock()
	defer s.mu.RUnlock()

	result := make([]model.Novel, len(s.novels))
	for i, n := range s.novels {
		result[i] = cloneNovel(n)
	}
	return result
}

// GetNovel returns a single novel by ID.
func (s *JSONStore) GetNovel(id string) (model.Novel, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	for _, n := range s.novels {
		if n.ID == id {
			return cloneNovel(n), nil
		}
	}
	return model.Novel{}, ErrNovelNotFound
}

// CreateNovel adds a new novel and persists it to disk.
func (s *JSONStore) CreateNovel(title, synopsis string) (model.Novel, error) {
	trimmedTitle := strings.TrimSpace(title)
	if trimmedTitle == "" {
		return model.Novel{}, fmt.Errorf("%w: title is required", ErrInvalidInput)
	}

	id, err := generateID("nvl")
	if err != nil {
		return model.Novel{}, err
	}

	now := time.Now().UTC().Format(time.RFC3339)
	novel := model.Novel{
		ID:        id,
		Title:     trimmedTitle,
		Synopsis:  strings.TrimSpace(synopsis),
		Chapters:  []model.Chapter{},
		CreatedAt: now,
		UpdatedAt: now,
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	s.novels = append(s.novels, novel)
	if err := s.saveLocked(); err != nil {
		s.novels = s.novels[:len(s.novels)-1]
		return model.Novel{}, err
	}

	return cloneNovel(novel), nil
}

// DeleteNovel removes a novel by ID.
func (s *JSONStore) DeleteNovel(id string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	idx := -1
	for i, n := range s.novels {
		if n.ID == id {
			idx = i
			break
		}
	}
	if idx == -1 {
		return ErrNovelNotFound
	}

	backup := s.novels[idx]
	s.novels = append(s.novels[:idx], s.novels[idx+1:]...)
	if err := s.saveLocked(); err != nil {
		// Restore on save failure.
		restored := make([]model.Novel, 0, len(s.novels)+1)
		restored = append(restored, s.novels[:idx]...)
		restored = append(restored, backup)
		restored = append(restored, s.novels[idx:]...)
		s.novels = restored
		return err
	}
	return nil
}

// CreateChapter adds a new chapter to an existing novel.
func (s *JSONStore) CreateChapter(novelID, title string) (model.Chapter, error) {
	trimmedTitle := strings.TrimSpace(title)
	if trimmedTitle == "" {
		return model.Chapter{}, fmt.Errorf("%w: chapter title is required", ErrInvalidInput)
	}

	id, err := generateID("chp")
	if err != nil {
		return model.Chapter{}, err
	}

	now := time.Now().UTC().Format(time.RFC3339)
	chapter := model.Chapter{
		ID:        id,
		Title:     trimmedTitle,
		Content:   "",
		WordCount: 0,
		UpdatedAt: now,
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	novelIdx := s.findNovelIndexLocked(novelID)
	if novelIdx == -1 {
		return model.Chapter{}, ErrNovelNotFound
	}

	prevNovelUpdated := s.novels[novelIdx].UpdatedAt
	s.novels[novelIdx].Chapters = append(s.novels[novelIdx].Chapters, chapter)
	s.novels[novelIdx].UpdatedAt = now

	if err := s.saveLocked(); err != nil {
		chs := s.novels[novelIdx].Chapters
		s.novels[novelIdx].Chapters = chs[:len(chs)-1]
		s.novels[novelIdx].UpdatedAt = prevNovelUpdated
		return model.Chapter{}, err
	}

	return chapter, nil
}

// UpdateChapter updates chapter content/title, recalculates wordCount, and accumulates writingTime.
func (s *JSONStore) UpdateChapter(novelID, chapterID string, req model.UpdateChapterRequest) (model.Chapter, error) {
	if req.WritingTimeDelta < 0 {
		return model.Chapter{}, fmt.Errorf("%w: writingTimeDelta cannot be negative", ErrInvalidInput)
	}
	if req.Title != nil && strings.TrimSpace(*req.Title) == "" {
		return model.Chapter{}, fmt.Errorf("%w: chapter title cannot be empty", ErrInvalidInput)
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	novelIdx := s.findNovelIndexLocked(novelID)
	if novelIdx == -1 {
		return model.Chapter{}, ErrNovelNotFound
	}

	chapterIdx := -1
	for i, ch := range s.novels[novelIdx].Chapters {
		if ch.ID == chapterID {
			chapterIdx = i
			break
		}
	}
	if chapterIdx == -1 {
		return model.Chapter{}, ErrChapterNotFound
	}

	prevChapter := s.novels[novelIdx].Chapters[chapterIdx]
	prevNovelUpdated := s.novels[novelIdx].UpdatedAt

	updated := prevChapter
	now := time.Now().UTC().Format(time.RFC3339)

	if req.Title != nil {
		updated.Title = strings.TrimSpace(*req.Title)
	}
	if req.Content != nil {
		updated.Content = *req.Content
		updated.WordCount = model.CountWords(*req.Content)
	}
	if req.WritingTimeDelta > 0 {
		updated.WritingTime += req.WritingTimeDelta
	}
	if strings.TrimSpace(req.LastActivityAt) != "" {
		updated.LastActivityAt = strings.TrimSpace(req.LastActivityAt)
	} else if req.Content != nil || req.WritingTimeDelta > 0 {
		updated.LastActivityAt = now
	}
	updated.UpdatedAt = now

	s.novels[novelIdx].Chapters[chapterIdx] = updated
	s.novels[novelIdx].UpdatedAt = now

	if err := s.saveLocked(); err != nil {
		s.novels[novelIdx].Chapters[chapterIdx] = prevChapter
		s.novels[novelIdx].UpdatedAt = prevNovelUpdated
		return model.Chapter{}, err
	}

	return updated, nil
}

// DeleteChapter removes a chapter from a novel.
func (s *JSONStore) DeleteChapter(novelID, chapterID string) error {
	s.mu.Lock()
	defer s.mu.Unlock()

	novelIdx := s.findNovelIndexLocked(novelID)
	if novelIdx == -1 {
		return ErrNovelNotFound
	}

	chapters := s.novels[novelIdx].Chapters
	chapterIdx := -1
	for i, ch := range chapters {
		if ch.ID == chapterID {
			chapterIdx = i
			break
		}
	}
	if chapterIdx == -1 {
		return ErrChapterNotFound
	}

	backupChapter := chapters[chapterIdx]
	prevNovelUpdated := s.novels[novelIdx].UpdatedAt
	now := time.Now().UTC().Format(time.RFC3339)

	s.novels[novelIdx].Chapters = append(chapters[:chapterIdx], chapters[chapterIdx+1:]...)
	s.novels[novelIdx].UpdatedAt = now

	if err := s.saveLocked(); err != nil {
		restored := make([]model.Chapter, 0, len(s.novels[novelIdx].Chapters)+1)
		restored = append(restored, s.novels[novelIdx].Chapters[:chapterIdx]...)
		restored = append(restored, backupChapter)
		restored = append(restored, s.novels[novelIdx].Chapters[chapterIdx:]...)
		s.novels[novelIdx].Chapters = restored
		s.novels[novelIdx].UpdatedAt = prevNovelUpdated
		return err
	}

	return nil
}

func (s *JSONStore) findNovelIndexLocked(novelID string) int {
	for i, n := range s.novels {
		if n.ID == novelID {
			return i
		}
	}
	return -1
}

func cloneNovel(n model.Novel) model.Novel {
	chapters := make([]model.Chapter, len(n.Chapters))
	copy(chapters, n.Chapters)
	n.Chapters = chapters
	return n
}

func generateID(prefix string) (string, error) {
	buf := make([]byte, 8)
	if _, err := rand.Read(buf); err != nil {
		return "", fmt.Errorf("generate id: %w", err)
	}
	return prefix + "_" + hex.EncodeToString(buf), nil
}
