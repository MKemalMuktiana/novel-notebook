package handler

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"

	"novel-notebook/internal/model"
	"novel-notebook/internal/storage"
)

// NovelHandler exposes REST API endpoints for novels, chapters, and optional UT workspace.
type NovelHandler struct {
	store   *storage.JSONStore
	utStore *storage.UTStore
}

// NewNovelHandler constructs a NovelHandler backed by store.
func NewNovelHandler(store *storage.JSONStore, utStore ...*storage.UTStore) *NovelHandler {
	var ut *storage.UTStore
	if len(utStore) > 0 {
		ut = utStore[0]
	}
	return &NovelHandler{store: store, utStore: ut}
}

// Router configures all HTTP routes and middleware.
func (h *NovelHandler) Router() http.Handler {
	r := chi.NewRouter()
	r.Use(middleware.Recoverer)
	r.Use(corsMiddleware)

	r.Get("/api/health", h.health)
	r.Get("/api/ut/workspace", h.getUTWorkspace)
	r.Put("/api/ut/workspace", h.saveUTWorkspace)

	r.Route("/api/novels", func(r chi.Router) {
		r.Get("/", h.listNovels)
		r.Post("/", h.createNovel)
		r.Get("/{id}", h.getNovel)
		r.Delete("/{id}", h.deleteNovel)
		r.Post("/{id}/chapters", h.createChapter)
		r.Put("/{id}/chapters/{chapterId}", h.updateChapter)
		r.Delete("/{id}/chapters/{chapterId}", h.deleteChapter)
	})

	return r
}

func (h *NovelHandler) health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (h *NovelHandler) listNovels(w http.ResponseWriter, r *http.Request) {
	novels := h.store.ListNovels()
	writeJSON(w, http.StatusOK, novels)
}

func (h *NovelHandler) createNovel(w http.ResponseWriter, r *http.Request) {
	var req model.CreateNovelRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	novel, err := h.store.CreateNovel(req.Title, req.Synopsis)
	if err != nil {
		handleStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, novel)
}

func (h *NovelHandler) getNovel(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	novel, err := h.store.GetNovel(id)
	if err != nil {
		handleStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, novel)
}

func (h *NovelHandler) deleteNovel(w http.ResponseWriter, r *http.Request) {
	id := chi.URLParam(r, "id")
	if err := h.store.DeleteNovel(id); err != nil {
		handleStoreError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *NovelHandler) createChapter(w http.ResponseWriter, r *http.Request) {
	novelID := chi.URLParam(r, "id")
	var req model.CreateChapterRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	chapter, err := h.store.CreateChapter(novelID, req.Title)
	if err != nil {
		handleStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, chapter)
}

func (h *NovelHandler) updateChapter(w http.ResponseWriter, r *http.Request) {
	novelID := chi.URLParam(r, "id")
	chapterID := chi.URLParam(r, "chapterId")

	var req model.UpdateChapterRequest
	if err := decodeJSON(r, &req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	chapter, err := h.store.UpdateChapter(novelID, chapterID, req)
	if err != nil {
		handleStoreError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, chapter)
}

func (h *NovelHandler) deleteChapter(w http.ResponseWriter, r *http.Request) {
	novelID := chi.URLParam(r, "id")
	chapterID := chi.URLParam(r, "chapterId")
	if err := h.store.DeleteChapter(novelID, chapterID); err != nil {
		handleStoreError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *NovelHandler) getUTWorkspace(w http.ResponseWriter, r *http.Request) {
	if h.utStore == nil {
		writeJSON(w, http.StatusOK, map[string]any{})
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(h.utStore.GetWorkspace())
}

func (h *NovelHandler) saveUTWorkspace(w http.ResponseWriter, r *http.Request) {
	if h.utStore == nil {
		writeError(w, http.StatusNotImplemented, "UT workspace storage is not configured")
		return
	}
	defer r.Body.Close()
	var payload json.RawMessage
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}
	if err := h.utStore.SaveWorkspace(payload); err != nil {
		handleStoreError(w, err)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(h.utStore.GetWorkspace())
}

func decodeJSON(r *http.Request, dst any) error {
	defer r.Body.Close()
	dec := json.NewDecoder(r.Body)
	return dec.Decode(dst)
}

func handleStoreError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, storage.ErrNovelNotFound), errors.Is(err, storage.ErrChapterNotFound):
		writeError(w, http.StatusNotFound, err.Error())
	case errors.Is(err, storage.ErrInvalidInput):
		writeError(w, http.StatusBadRequest, err.Error())
	default:
		writeError(w, http.StatusInternalServerError, "internal server error")
	}
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, map[string]string{"error": message})
}

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(data)
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
