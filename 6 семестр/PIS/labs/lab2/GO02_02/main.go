package main

import (
	"GO02_02/go02_02lib"
	"fmt"
	"net/http"
)

var A01 int = 3

func handler(w http.ResponseWriter, r *http.Request) {

	if r.Method != http.MethodGet {
		http.Error(w, "Не Get запрос", http.StatusMethodNotAllowed)
		return
	}
	fmt.Fprintf(w, "A01 = %d\n", A01)
	fmt.Fprintf(w, "A02 = %t\n", A02)
	fmt.Fprintf(w, "A03 = %s", go02_02lib.A03)
}

func main() {
	http.HandleFunc("/", handler)
	fmt.Println("Server GO02_02 started at :4000")
	http.ListenAndServe(":4000", nil)
}
