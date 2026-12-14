package storage

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
)

// UTStore persists formative usability testing workspace data in a dedicated JSON file.
type UTStore struct {
	mu       sync.RWMutex
	filePath string
	raw      json.RawMessage
}

// NewUTStore loads or initializes a UTStore at filePath.
func NewUTStore(filePath string) (*UTStore, error) {
	store := &UTStore{
		filePath: filePath,
		raw:      json.RawMessage(`{}`),
	}
	if err := store.load(); err != nil {
		return nil, err
	}
	return store, nil
}

func (s *UTStore) load() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if err := os.MkdirAll(filepath.Dir(s.filePath), 0o755); err != nil {
		return fmt.Errorf("create ut data directory: %w", err)
	}

	data, err := os.ReadFile(s.filePath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			s.raw = json.RawMessage(`{}`)
			return s.saveLocked()
		}
		return fmt.Errorf("read ut storage file: %w", err)
	}

	trimmed := strings.TrimSpace(string(data))
	if trimmed == "" || !json.Valid([]byte(trimmed)) {
		s.raw = json.RawMessage(`{}`)
		return nil
	}
	s.raw = json.RawMessage(trimmed)
	return nil
}

func (s *UTStore) saveLocked() error {
	var formatted []byte
	var obj any
	if err := json.Unmarshal(s.raw, &obj); err != nil {
		return fmt.Errorf("validate ut json: %w", err)
	}
	formatted, err := json.MarshalIndent(obj, "", "  ")
	if err != nil {
		return fmt.Errorf("marshal ut json: %w", err)
	}
	formatted = append(formatted, '\n')

	dir := filepath.Dir(s.filePath)
	tmpFile, err := os.CreateTemp(dir, "ut-*.tmp")
	if err != nil {
		return fmt.Errorf("create ut temp file: %w", err)
	}
	tmpPath := tmpFile.Name()

	if _, err := tmpFile.Write(formatted); err != nil {
		_ = tmpFile.Close()
		_ = os.Remove(tmpPath)
		return fmt.Errorf("write ut temp file: %w", err)
	}
	if err := tmpFile.Close(); err != nil {
		_ = os.Remove(tmpPath)
		return fmt.Errorf("close ut temp file: %w", err)
	}
	if err := os.Rename(tmpPath, s.filePath); err != nil {
		_ = os.Remove(tmpPath)
		return fmt.Errorf("replace ut storage file: %w", err)
	}
	return nil
}

// GetWorkspace returns a copy of the stored UT workspace JSON.
func (s *UTStore) GetWorkspace() json.RawMessage {
	s.mu.RLock()
	defer s.mu.RUnlock()

	cp := make([]byte, len(s.raw))
	copy(cp, s.raw)
	return cp
}

// SaveWorkspace validates and persists a new UT workspace JSON payload.
func (s *UTStore) SaveWorkspace(payload json.RawMessage) error {
	if !json.Valid(payload) {
		return fmt.Errorf("%w: invalid JSON workspace payload", ErrInvalidInput)
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	prev := s.raw
	cp := make([]byte, len(payload))
	copy(cp, payload)
	s.raw = cp

	if err := s.saveLocked(); err != nil {
		s.raw = prev
		return err
	}
	return nil
}
