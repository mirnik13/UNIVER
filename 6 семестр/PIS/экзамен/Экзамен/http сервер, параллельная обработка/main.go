package main

import (
	"fmt"
	"net/http"
	"time"
)

func handler(w http.ResponseWriter, r *http.Request) {

	id := time.Now().UnixNano()
	fmt.Printf("%d:start\n", id)
	time.Sleep(3 * time.Second)
	fmt.Fprint(w, "Hello world!")
	fmt.Printf("%d:end\n", id)
}

func main() {

	http.HandleFunc("/", handler)
	fmt.Println("Server started on localhost:3000")
	http.ListenAndServe("localhost:3000", nil)
}


