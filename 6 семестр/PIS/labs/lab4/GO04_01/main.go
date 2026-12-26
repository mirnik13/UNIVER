package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strconv"
	"sync"

	"github.com/gorilla/mux"
)

type Celebrity struct {
	Id           int    `json:"id"`
	FullName     string `json:"fullName"`
	Nationality  string `json:"nationality"`
	ReqPhotoPath string `json:"reqPhotoPath"`
}

const celebritiesFile = "Celebrities.json"

var celebritiesMu sync.RWMutex

func readCelebrities() ([]Celebrity, error) {
	data, err := os.ReadFile(celebritiesFile)
	if err != nil {
		return nil, err
	}
	var list []Celebrity
	if err := json.Unmarshal(data, &list); err != nil {
		return nil, err
	}
	return list, nil
}

func writeCelebrities(list []Celebrity) error {
	data, err := json.MarshalIndent(list, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(celebritiesFile, data, 0644)
}

// трассировка запросов
func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		log.Printf("%s %s from %s", r.Method, r.URL.RequestURI(), r.RemoteAddr)
		next.ServeHTTP(w, r)
	})
}

func handleGetAll(w http.ResponseWriter, r *http.Request) {
	celebritiesMu.RLock()
	defer celebritiesMu.RUnlock()
	list, err := readCelebrities()
	if err != nil {
		log.Printf("read celebrities: %v", err)
		http.Error(w, `{"error":"failed to read celebrities"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	if err := json.NewEncoder(w).Encode(list); err != nil {
		log.Printf("encode response: %v", err)
	}
}

func handleGetByID(w http.ResponseWriter, r *http.Request) {
	celebritiesMu.RLock()
	defer celebritiesMu.RUnlock()
	idStr := mux.Vars(r)["id"] //извлекаем id из пути
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	list, err := readCelebrities()
	if err != nil {
		log.Printf("read celebrities: %v", err)
		http.Error(w, `{"error":"failed to read celebrities"}`, http.StatusInternalServerError)
		return
	}
	for _, c := range list {
		if c.Id == id {
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			if err := json.NewEncoder(w).Encode(c); err != nil {
				log.Printf("encode response: %v", err)
			}
			return
		}
	}
	http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
}

func handlePost(w http.ResponseWriter, r *http.Request) {
	var c Celebrity
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, `{"error":"invalid json"}`, http.StatusBadRequest)
		return
	}

	celebritiesMu.Lock()
	defer celebritiesMu.Unlock()

	list, err := readCelebrities()
	if err != nil {
		log.Printf("read celebrities: %v", err)
		http.Error(w, `{"error":"failed to read celebrities"}`, http.StatusInternalServerError)
		return
	}
	for _, existing := range list {
		if existing.Id == c.Id {
			http.Error(w, `{"error":"id already exists"}`, http.StatusConflict)
			return
		}
	}
	list = append(list, c)
	if err := writeCelebrities(list); err != nil {
		log.Printf("write celebrities: %v", err)
		http.Error(w, `{"error":"failed to save celebrities"}`, http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(c); err != nil {
		log.Printf("encode response: %v", err)
	}
}

func handlePut(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}
	var c Celebrity
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, `{"error":"invalid json"}`, http.StatusBadRequest)
		return
	}
	c.Id = id

	celebritiesMu.Lock()
	defer celebritiesMu.Unlock()

	list, err := readCelebrities()
	if err != nil {
		log.Printf("read celebrities: %v", err)
		http.Error(w, `{"error":"failed to read celebrities"}`, http.StatusInternalServerError)
		return
	}
	for i := range list {
		if list[i].Id == id {
			list[i] = c
			if err := writeCelebrities(list); err != nil {
				log.Printf("write celebrities: %v", err)
				http.Error(w, `{"error":"failed to save celebrities"}`, http.StatusInternalServerError)
				return
			}
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			if err := json.NewEncoder(w).Encode(c); err != nil {
				log.Printf("encode response: %v", err)
			}
			return
		}
	}
	http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
}

func handleDelete(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, err := strconv.Atoi(idStr)
	if err != nil {
		http.Error(w, `{"error":"invalid id"}`, http.StatusBadRequest)
		return
	}

	celebritiesMu.Lock()
	defer celebritiesMu.Unlock()

	list, err := readCelebrities()
	if err != nil {
		log.Printf("read celebrities: %v", err)
		http.Error(w, `{"error":"failed to read celebrities"}`, http.StatusInternalServerError)
		return
	}
	for i := range list {
		if list[i].Id == id {
			list = append(list[:i], list[i+1:]...)//
			if err := writeCelebrities(list); err != nil {
				log.Printf("write celebrities: %v", err)
				http.Error(w, `{"error":"failed to save celebrities"}`, http.StatusInternalServerError)
				return
			}
			w.WriteHeader(http.StatusNoContent)
			return
		}
	}
	http.Error(w, `{"error":"not found"}`, http.StatusNotFound)
}

func main() {
	r := mux.NewRouter()
	r.Use(loggingMiddleware)

	r.HandleFunc("/Celebrities", handlePost).Methods(http.MethodPost)
	r.HandleFunc("/Celebrities/All", handleGetAll).Methods(http.MethodGet)
	r.HandleFunc("/Celebrities/{id:[0-9]+}", handleGetByID).Methods(http.MethodGet)
	r.HandleFunc("/Celebrities/{id:[0-9]+}", handlePut).Methods(http.MethodPut)
	r.HandleFunc("/Celebrities/{id:[0-9]+}", handleDelete).Methods(http.MethodDelete)

	log.Println("listening on :3000")
	log.Fatal(http.ListenAndServe(":3000", r))
}
