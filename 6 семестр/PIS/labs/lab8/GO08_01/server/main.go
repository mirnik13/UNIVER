package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

func handleConnections(w http.ResponseWriter, r *http.Request) {

	ws, err := upgrader.Upgrade(w, r, nil) //////
	if err != nil {
		log.Fatal(err)
	}
	defer ws.Close()

	log.Println("Клиент подключен")

	for {
		messageType, p, err := ws.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("Ошибка: %v", err)
			}
			log.Println("Соединение закрыто клиентом")
			break
		}

		log.Printf("Получено: %s", string(p))

		response := fmt.Sprintf("from server: %s", string(p))

		err = ws.WriteMessage(messageType, []byte(response))
		if err != nil {
			log.Println(err)
			break
		}
	}
}

func main() {
	http.HandleFunc("/", handleConnections)

	log.Println("Сервер запущен на порту :3000")
	err := http.ListenAndServe(":3000", nil)
	if err != nil {
		log.Fatal("ListenAndServe: ", err)
	}
}
