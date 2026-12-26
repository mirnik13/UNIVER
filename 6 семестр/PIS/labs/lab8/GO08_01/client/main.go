package main

import (
	"fmt"
	"log"
	"net/url"
	"time"

	"github.com/gorilla/websocket"
)

func main() {

	u := url.URL{Scheme: "ws", Host: "localhost:3000", Path: "/"}
	log.Printf("Подключение к %s", u.String())

	c, _, err := websocket.DefaultDialer.Dial(u.String(), nil)
	if err != nil {
		log.Fatal("Ошибка подключения:", err)
	}
	defer c.Close()

	for i := 1; i <= 5; i++ {
		msg := fmt.Sprintf("Сообщение №%d", i)
		err := c.WriteMessage(websocket.TextMessage, []byte(msg))
		if err != nil {
			log.Println("Ошибка отправки:", err)
			return
		}

		_, message, err := c.ReadMessage()
		if err != nil {
			log.Println("Ошибка чтения:", err)
			return
		}
		log.Printf("Ответ от сервера: %s", string(message))

		/////
		time.Sleep(1 * time.Second)
	}

	log.Println("Работа завершена. Закрытие соединения.")
	err = c.WriteMessage(websocket.CloseMessage, websocket.FormatCloseMessage(websocket.CloseNormalClosure, ""))
	if err != nil {
		log.Println("Ошибка при закрытии:", err)
	}
}
