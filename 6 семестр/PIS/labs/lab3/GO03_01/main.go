package main

import (
	"fmt"
	"log"
	"net/http"
)

func mainHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("Метод: %s, Путь: %s", r.Method, r.URL.Path)
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, "Ответ")
}

func main() {
	http.HandleFunc("/", mainHandler)
	log.Println("Запущен")
	http.ListenAndServe(":3000", nil)

}
