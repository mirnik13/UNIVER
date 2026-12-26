package main

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math"
	"net/http"
	"sync"

	"github.com/gorilla/mux"
)

type RPCRequest struct {
	JSONRPC string           `json:"jsonrpc"`
	Method  string           `json:"method"`
	Params  json.RawMessage  `json:"params"`
	ID      *json.RawMessage `json:"id"`
}

type RPCResponse struct {
	JSONRPC string           `json:"jsonrpc"`
	Result  interface{}      `json:"result,omitempty"`
	Error   interface{}      `json:"error,omitempty"`
	ID      *json.RawMessage `json:"id"`
}

var (
	precision = 0
	mu        sync.Mutex
)

func round(val float64, n int) float64 {
	ratio := math.Pow(10, float64(n))
	return math.Round(val*ratio) / ratio
}

func parseParams(raw json.RawMessage) (float64, float64, error) {

	var sliceParams []float64
	if err := json.Unmarshal(raw, &sliceParams); err == nil && len(sliceParams) >= 2 {
		return sliceParams[0], sliceParams[1], nil
	}

	var mapParams map[string]float64
	if err := json.Unmarshal(raw, &mapParams); err == nil {
		x, okX := mapParams["x"]
		y, okY := mapParams["y"]
		if okX && okY {
			return x, y, nil
		}
	}

	return 0, 0, fmt.Errorf("invalid params format")
}

func handleSingleRequest(req RPCRequest) *RPCResponse {
	log.Printf("Processing method: %s", req.Method)

	if req.Method == "pre" {
		var p map[string]int
		if err := json.Unmarshal(req.Params, &p); err == nil {
			if n, ok := p["N"]; ok {
				mu.Lock()
				precision = n
				mu.Unlock()
				log.Printf("Precision set to: %d", n)
				// УВЕДОМЛЕНИЕ
				if req.ID != nil {
					return &RPCResponse{JSONRPC: "2.0", Result: map[string]string{"Status": "ok"}, ID: req.ID}
				}
				return nil
			}
		}
	}

	x, y, err := parseParams(req.Params)
	if err != nil && req.Method != "pre" { //////////////////////////////////////////////////
		return &RPCResponse{JSONRPC: "2.0", Error: "Invalid params", ID: req.ID}
	}

	var res float64
	switch req.Method {
	case "sum":
		res = x + y
	case "sub":
		res = x - y
	case "mul":
		res = x * y
	case "div":
		if y == 0 {
			return &RPCResponse{JSONRPC: "2.0", Error: "Деление на ноль", ID: req.ID}
		}
		res = x / y
	default:
		return &RPCResponse{JSONRPC: "2.0", Error: "Method not found", ID: req.ID}
	}

	mu.Lock()
	finalVal := round(res, precision)
	mu.Unlock()

	return &RPCResponse{ ////////////////////////////////////////////////////
		JSONRPC: "2.0",
		Result:  map[string]float64{"Value": finalVal},
		ID:      req.ID,
	}
}

func rpcHandler(w http.ResponseWriter, r *http.Request) {
	body, _ := io.ReadAll(r.Body)

	if len(body) > 0 && body[0] == '[' {

		var requests []RPCRequest
		if err := json.Unmarshal(body, &requests); err != nil {
			http.Error(w, "Неверный JSON", http.StatusBadRequest)
			return
		}

		var responses []RPCResponse
		for _, req := range requests {
			resp := handleSingleRequest(req)
			if resp != nil && req.ID != nil { // уведомление
				responses = append(responses, *resp)
			} else if resp != nil && req.Method == "pre" {

				responses = append(responses, *resp)
			}
		}
		w.Header().Set("Content-Type", "application/json") //////////////////////////////
		json.NewEncoder(w).Encode(responses)               //////////////////
	} else {
		var req RPCRequest
		if err := json.Unmarshal(body, &req); err != nil {
			http.Error(w, "Invalid JSON", http.StatusBadRequest)
			return
		}
		resp := handleSingleRequest(req)
		if resp != nil {
			w.Header().Set("Content-Type", "application/json")
			json.NewEncoder(w).Encode(resp) //////////////////
		} else {
			w.WriteHeader(http.StatusNoContent)
		}
	}
}

func main() {
	r := mux.NewRouter()
	r.HandleFunc("/rpc", rpcHandler).Methods("POST")

	log.Println("Server started on :3000")
	if err := http.ListenAndServe(":3000", r); err != nil {
		log.Fatal(err)
	}
}
