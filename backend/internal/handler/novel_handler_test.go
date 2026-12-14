package handler

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"novel-notebook/internal/model"
	"novel-notebook/internal/storage"
)

func setupTestServer(t *testing.T) http.Handler {
	t.Helper()
	dir := t.TempDir()
	store, err := storage.NewJSONStore(filepath.Join(dir, "novels.json"))
	if err != nil {
		t.Fatalf("NewJSONStore: %v", err)
	}
	utStore, err := storage.NewUTStore(filepath.Join(dir, "ut-workspace.json"))
	if err != nil {
		t.Fatalf("NewUTStore: %v", err)
	}
	return NewNovelHandler(store, utStore).Router()
}

func TestNovelAndChapterAPI(t *testing.T) {
	router := setupTestServer(t)

	// 1. Create novel
	body := bytes.NewBufferString(`{"title":"Buku Catatan","synopsis":"Draf pertama"}`)
	req := httptest.NewRequest(http.MethodPost, "/api/novels", body)
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("POST /api/novels status = %d, body = %s", rec.Code, rec.Body.String())
	}

	var createdNovel model.Novel
	if err := json.NewDecoder(rec.Body).Decode(&createdNovel); err != nil {
		t.Fatalf("decode novel: %v", err)
	}

	// 2. List novels
	req = httptest.NewRequest(http.MethodGet, "/api/novels", nil)
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/novels status = %d", rec.Code)
	}

	var list []model.Novel
	if err := json.NewDecoder(rec.Body).Decode(&list); err != nil {
		t.Fatalf("decode list: %v", err)
	}
	if len(list) != 1 || list[0].ID != createdNovel.ID {
		t.Fatalf("unexpected list: %+v", list)
	}

	// 3. Create chapter
	req = httptest.NewRequest(http.MethodPost, "/api/novels/"+createdNovel.ID+"/chapters", bytes.NewBufferString(`{"title":"Prolog"}`))
	req.Header.Set("Content-Type", "application/json")
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusCreated {
		t.Fatalf("POST chapter status = %d, body = %s", rec.Code, rec.Body.String())
	}

	var ch model.Chapter
	if err := json.NewDecoder(rec.Body).Decode(&ch); err != nil {
		t.Fatalf("decode chapter: %v", err)
	}

	// 4. Autosave chapter content + writingTimeDelta
	req = httptest.NewRequest(
		http.MethodPut,
		"/api/novels/"+createdNovel.ID+"/chapters/"+ch.ID,
		bytes.NewBufferString(`{"content":"Hujan turun di **kota tua** malam ini.","writingTimeDelta":15}`),
	)
	req.Header.Set("Content-Type", "application/json")
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("PUT chapter status = %d, body = %s", rec.Code, rec.Body.String())
	}

	var updatedCh model.Chapter
	if err := json.NewDecoder(rec.Body).Decode(&updatedCh); err != nil {
		t.Fatalf("decode updated chapter: %v", err)
	}
	if updatedCh.WordCount != 7 || updatedCh.WritingTime != 15 {
		t.Fatalf("unexpected updated chapter: %+v", updatedCh)
	}

	// 5. Get novel detail
	req = httptest.NewRequest(http.MethodGet, "/api/novels/"+createdNovel.ID, nil)
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("GET novel detail status = %d", rec.Code)
	}

	var detail model.Novel
	if err := json.NewDecoder(rec.Body).Decode(&detail); err != nil {
		t.Fatalf("decode detail: %v", err)
	}
	if len(detail.Chapters) != 1 || detail.Chapters[0].WordCount != 7 {
		t.Fatalf("unexpected detail chapters: %+v", detail.Chapters)
	}

	// 6. Delete chapter & novel
	req = httptest.NewRequest(http.MethodDelete, "/api/novels/"+createdNovel.ID+"/chapters/"+ch.ID, nil)
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("DELETE chapter status = %d", rec.Code)
	}

	req = httptest.NewRequest(http.MethodDelete, "/api/novels/"+createdNovel.ID, nil)
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("DELETE novel status = %d", rec.Code)
	}
}

func TestValidationErrors(t *testing.T) {
	router := setupTestServer(t)

	req := httptest.NewRequest(http.MethodPost, "/api/novels", bytes.NewBufferString(`{"title":"   "}`))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 for blank title, got %d", rec.Code)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/novels/nonexistent", nil)
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404 for unknown novel, got %d", rec.Code)
	}
}

func TestUTWorkspaceAPI(t *testing.T) {
	router := setupTestServer(t)

	req := httptest.NewRequest(
		http.MethodPut,
		"/api/ut/workspace",
		bytes.NewBufferString(`{"sessions":[{"code":"P01"}],"findings":[{"id":"F01"}]}`),
	)
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("PUT /api/ut/workspace status = %d, body = %s", rec.Code, rec.Body.String())
	}

	req = httptest.NewRequest(http.MethodGet, "/api/ut/workspace", nil)
	rec = httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /api/ut/workspace status = %d", rec.Code)
	}

	var data map[string]any
	if err := json.NewDecoder(rec.Body).Decode(&data); err != nil {
		t.Fatalf("decode ut workspace: %v", err)
	}
	sessions, ok := data["sessions"].([]any)
	if !ok || len(sessions) != 1 {
		t.Fatalf("unexpected ut workspace payload: %+v", data)
	}
}
