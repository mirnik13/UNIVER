package main

import (
	"GO03_02/P03_02"
	"fmt"
	"log"
	"net/http"
)

var statistics = &P03_02.Stats{}

func HandlerS(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/S" {
		http.NotFound(w, r)
		return
	}

	switch r.Method {
	case http.MethodGet:
		statistics.PlusGet()
		go w.Write([]byte("GET /S"))
	case http.MethodPost:
		go statistics.PlusPost()
		w.Write([]byte("POST /S"))
	default:
		w.WriteHeader(http.StatusMethodNotAllowed)
	}
}

func HandlerG(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	w.Header().Set("Content-Type", "text/plain")
	fmt.Fprint(w, statistics.GenStr())
}

func main() {
	http.HandleFunc("/S", HandlerS)
	http.HandleFunc("/G", HandlerG)

	log.Println("Сервер запущен")
	http.ListenAndServe(":3000", nil)

}
