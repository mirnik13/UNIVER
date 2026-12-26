package main

import (
	"flag"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
)

func main() {

	user := flag.String("u", "webdav", "Username")
	pass := flag.String("p", "12345", "Password")
	flag.Parse()

	args := flag.Args()
	if len(args) < 2 {
		fmt.Println("Usage: go run main.go [-u user] [-p pass] <METHOD> <URL> [EXTRA]")
		fmt.Println("Methods: MKCOL, GET, DELETE, PUT (path), COPY (dest), MOVE (dest)")
		return
	}

	method, url := strings.ToUpper(args[0]), args[1]
	var body io.Reader
	var err error

	var extra string
	if len(args) > 2 {
		extra = args[2]
	}

	if method == "PUT" && extra != "" {
		file, err := os.Open(extra)
		if err != nil {
			fmt.Printf("File error: %v\n", err)
			return
		}
		defer file.Close()
		body = file
	}

	req, _ := http.NewRequest(method, url, body)
	req.SetBasicAuth(*user, *pass) //для nginx

	if (method == "COPY" || method == "MOVE") && extra != "" {
		req.Header.Set("Destination", extra)
	}

	client := &http.Client{}
	resp, err := client.Do(req) //запрос ответ
	if err != nil {
		fmt.Printf("Request error: %v\n", err)
		return
	}
	defer resp.Body.Close()

	fmt.Printf("--> %s %s\n", method, url)
	fmt.Printf("<-- Status: %s\n", resp.Status)

	if method == "GET" || resp.StatusCode >= 400 {
		respBody, _ := io.ReadAll(resp.Body)
		if len(respBody) > 0 {
			fmt.Printf("Response:\n%s\n", string(respBody))
		}
	}
}
