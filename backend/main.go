package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"

	"novel-notebook/internal/handler"
	"novel-notebook/internal/storage"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	dataFile := os.Getenv("DATA_FILE")
	if dataFile == "" {
		dataFile = filepath.Join("data", "novels.json")
	}

	utDataFile := os.Getenv("UT_DATA_FILE")
	if utDataFile == "" {
		utDataFile = filepath.Join("data", "ut-workspace.json")
	}

	store, err := storage.NewJSONStore(dataFile)
	if err != nil {
		log.Fatalf("failed to initialize storage: %v", err)
	}

	utStore, err := storage.NewUTStore(utDataFile)
	if err != nil {
		log.Fatalf("failed to initialize UT storage: %v", err)
	}

	h := handler.NewNovelHandler(store, utStore)
	addr := ":" + port
	log.Printf("Novel Notebook API listening on http://localhost%s (data: %s)", addr, dataFile)
	if err := http.ListenAndServe(addr, h.Router()); err != nil {
		log.Fatalf("server error: %v", err)
	}
}
