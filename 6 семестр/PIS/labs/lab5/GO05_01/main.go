package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
	_ "github.com/microsoft/go-mssqldb"
)

type Celebrity struct {
	Id           int    `json:"id"`
	FullName     string `json:"fullName"`
	Nationality  string `json:"nationality"`
	ReqPhotoPath string `json:"reqPhotoPath"`
}

var db *sql.DB

func main() {
	var err error

	connString := "sqlserver://sa:1111@localhost:1433?database=Lab5DB&encrypt=disable"

	db, err = sql.Open("sqlserver", connString)
	if err != nil {
		log.Fatal("Ошибка конфигурации БД: ", err)
	}
	defer db.Close()

	if err = db.Ping(); err != nil {
		log.Fatal("БД недоступна: ", err)
	}
	log.Println("Успешное подключение к базе данных MSSQL")

	router := mux.NewRouter()

	router.HandleFunc("/Celebrities/All", getAllCelebrities).Methods("GET")
	router.HandleFunc("/Celebrities/{id}", getCelebrityById).Methods("GET")
	router.HandleFunc("/Celebrities", createCelebrity).Methods("POST")
	router.HandleFunc("/Celebrities/{id}", updateCelebrity).Methods("PUT")
	router.HandleFunc("/Celebrities/{id}", deleteCelebrity).Methods("DELETE")

	log.Println("Сервер запущен на http://localhost:3000")
	log.Fatal(http.ListenAndServe(":3000", router))
}

// GET /Celebrities/All - Получить всю коллекцию
func getAllCelebrities(w http.ResponseWriter, r *http.Request) {
	log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)

	rows, err := db.Query("SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities")
	if err != nil {
		log.Println("Ошибка Query:", err)
		http.Error(w, "Internal Server Error", 500)
		return
	}
	defer rows.Close()

	var list []Celebrity
	for rows.Next() {
		var c Celebrity
		if err := rows.Scan(&c.Id, &c.FullName, &c.Nationality, &c.ReqPhotoPath); err != nil {
			log.Println("Ошибка Scan:", err)
			continue
		}
		list = append(list, c)
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(list)
}

// GET /Celebrities/{id} - Получить элемент по Id
func getCelebrityById(w http.ResponseWriter, r *http.Request) {
	log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
	idStr := mux.Vars(r)["id"]
	id, _ := strconv.Atoi(idStr)

	var c Celebrity
	err := db.QueryRow("SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities WHERE Id = @p1", id).
		Scan(&c.Id, &c.FullName, &c.Nationality, &c.ReqPhotoPath)

	if err == sql.ErrNoRows {
		log.Printf("Элемент с ID %d не найден", id)
		http.Error(w, "Element not found", http.StatusNotFound) // 404
		return
	} else if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(c)
}

// POST /Celebrities - Добавить элемент
func createCelebrity(w http.ResponseWriter, r *http.Request) {
	log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
	var c Celebrity
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, "Bad Request", 400)
		return
	}

	// Проверка на дублирование Id
	var exists bool
	err := db.QueryRow("SELECT 1 FROM Celebrities WHERE Id = @p1", c.Id).Scan(&exists)
	if err != sql.ErrNoRows {
		log.Printf("Конфликт: Id %d уже существует", c.Id)
		http.Error(w, "Conflict: Duplicate Id", http.StatusConflict) // 409
		return
	}

	_, err = db.Exec("INSERT INTO Celebrities (Id, FullName, Nationality, ReqPhotoPath) VALUES (@p1, @p2, @p3, @p4)",
		c.Id, c.FullName, c.Nationality, c.ReqPhotoPath)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(c)
}

// PUT /Celebrities/{id} - Изменить элемент
func updateCelebrity(w http.ResponseWriter, r *http.Request) {
	log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
	idStr := mux.Vars(r)["id"]
	id, _ := strconv.Atoi(idStr)

	var c Celebrity
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, "Bad Request", 400)
		return
	}

	result, err := db.Exec("UPDATE Celebrities SET FullName=@p1, Nationality=@p2, ReqPhotoPath=@p3 WHERE Id=@p4",
		c.FullName, c.Nationality, c.ReqPhotoPath, id)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		log.Printf("Не удалось обновить: ID %d не существует", id)
		http.Error(w, "Not Found", http.StatusNotFound) // 404
		return
	}

	fmt.Fprintf(w, "Element with Id %d updated", id)
}

// DELETE /Celebrities/{id} - Удалить элемент
func deleteCelebrity(w http.ResponseWriter, r *http.Request) {
	log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
	idStr := mux.Vars(r)["id"]
	id, _ := strconv.Atoi(idStr)

	result, err := db.Exec("DELETE FROM Celebrities WHERE Id = @p1", id)
	if err != nil {
		http.Error(w, err.Error(), 500)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		log.Printf("Не удалось удалить: ID %d не существует", id)
		http.Error(w, "Not Found", http.StatusNotFound) // 404
		return
	}

	fmt.Fprintf(w, "Element with Id %d deleted", id)
}
