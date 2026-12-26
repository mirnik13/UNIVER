package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"

	"GO11_01/api"
)

type CelebrityServer struct {
	db *sql.DB
}

func (s *CelebrityServer) GetAllCelebrities(w http.ResponseWriter, r *http.Request) {
	rows, err := s.db.Query("SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities")
	if err != nil {
		log.Println("Ошибка Query:", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	defer rows.Close()
	// из строки в структуру
	var list []api.Celebrity
	for rows.Next() {
		var c api.Celebrity
		if err := rows.Scan(&c.Id, &c.FullName, &c.Nationality, &c.ReqPhotoPath); err != nil {
			log.Println("Ошибка Scan:", err)
			continue
		}
		list = append(list, c)
	}
	if list == nil {
		list = []api.Celebrity{}
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(list); err != nil {
		log.Println("Ошибка Encode:", err)
	}
}

// получение элемента по ID
func (s *CelebrityServer) GetCelebrityById(w http.ResponseWriter, r *http.Request, id api.CelebrityId) {
	var c api.Celebrity
	err := s.db.QueryRow(
		"SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities WHERE Id = @p1",
		id,
	).Scan(&c.Id, &c.FullName, &c.Nationality, &c.ReqPhotoPath)

	if err == sql.ErrNoRows {
		log.Printf("Элемент с ID %d не найден", id)
		http.Error(w, "Element not found", http.StatusNotFound)
		return
	}
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(c); err != nil {
		log.Println("Ошибка Encode:", err)
	}
}

// Создание элемента
func (s *CelebrityServer) CreateCelebrity(w http.ResponseWriter, r *http.Request) {
	var c api.Celebrity
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var exists int
	err := s.db.QueryRow("SELECT 1 FROM Celebrities WHERE Id = @p1", c.Id).Scan(&exists)
	if err != sql.ErrNoRows {
		if err == nil {
			log.Printf("Конфликт: Id %d уже существует", c.Id)
			http.Error(w, "Conflict: Duplicate Id", http.StatusConflict)
			return
		}
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	_, err = s.db.Exec(
		"INSERT INTO Celebrities (Id, FullName, Nationality, ReqPhotoPath) VALUES (@p1, @p2, @p3, @p4)",
		c.Id, c.FullName, c.Nationality, c.ReqPhotoPath,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(c); err != nil {
		log.Println("Ошибка Encode:", err)
	}
}

// Изменение элемента
func (s *CelebrityServer) UpdateCelebrity(w http.ResponseWriter, r *http.Request, id api.CelebrityId) {
	var body api.CelebrityUpdate
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	result, err := s.db.Exec(
		"UPDATE Celebrities SET FullName=@p1, Nationality=@p2, ReqPhotoPath=@p3 WHERE Id=@p4",
		body.FullName, body.Nationality, body.ReqPhotoPath, id,
	)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		log.Printf("Не удалось обновить: ID %d не существует", id)
		http.Error(w, "Not Found", http.StatusNotFound)
		return
	}

	fmt.Fprintf(w, "Element with Id %d updated", id)
}

// Удаление элемента
func (s *CelebrityServer) DeleteCelebrity(w http.ResponseWriter, r *http.Request, id api.CelebrityId) {
	result, err := s.db.Exec("DELETE FROM Celebrities WHERE Id = @p1", id)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		log.Printf("Не удалось удалить: ID %d не существует", id)
		http.Error(w, "Not Found", http.StatusNotFound)
		return
	}

	fmt.Fprintf(w, "Element with Id %d deleted", id)
}
