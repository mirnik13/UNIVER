package main

import (
	"GO02_01/go02_01lib"
	"fmt"
	"net/http"
)

const C01 = 3.14

func handler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Не Get запрос", http.StatusMethodNotAllowed)
		return
	}
	fmt.Fprintf(w, "C01 = %e,\n", C01)
	fmt.Fprintf(w, "C02 = %e,\n", C02)
	fmt.Fprintf(w, "C03 = %e", go02_01lib.C03)
}

func main() {
	http.HandleFunc("/", handler)
	fmt.Println("Сервер запущен на http://localhost:3000")
	http.ListenAndServe(":3000", nil)
}
