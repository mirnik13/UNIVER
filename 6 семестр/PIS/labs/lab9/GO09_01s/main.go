package main

import (
	"log"
	"net/http"
	"os"

	"golang.org/x/net/webdav"
)

const (
	addr       = ":8085"
	storageDir = "./storage"
)

func main() {
	if err := os.MkdirAll(storageDir, 0o755); err != nil {
		log.Fatalf("failed to create storage directory %q: %v", storageDir, err)
	}
	////////////////////////
	davHandler := &webdav.Handler{
		FileSystem: webdav.Dir(storageDir),
		LockSystem: webdav.NewMemLS(), //не хочу 2
	}

	log.Printf("WebDAV server is running on http://localhost%s", addr)
	log.Printf("Storage directory: %s", storageDir)

	if err := http.ListenAndServe(addr, logMiddleware(davHandler)); err != nil { //запуск
		log.Fatalf("server error: %v", err)
	}
}

func logMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		log.Printf("Request: %s %s", r.Method, r.URL.Path)
		next.ServeHTTP(w, r)
	})
}
