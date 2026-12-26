package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"strconv"

	"github.com/gorilla/mux"
	"gorm.io/driver/sqlserver"
	"gorm.io/gorm"
)

type Celebrity struct {
	Id           int    `gorm:"primaryKey;autoIncrement:false;column:Id" json:"id"`
	FullName     string `gorm:"column:FullName" json:"fullName"`
	Nationality  string `gorm:"column:Nationality" json:"nationality"`
	ReqPhotoPath string `gorm:"column:ReqPhotoPath" json:"reqPhotoPath"`
}

var db *gorm.DB

func main() {
	dsn := "sqlserver://sa:1111@localhost:1433?database=Lab5DB&encrypt=disable"
	var err error
	db, err = gorm.Open(sqlserver.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Ошибка подключения к БД: ", err)
	}

	if err := db.AutoMigrate(&Celebrity{}); err != nil {
		log.Fatal("Ошибка миграции: ", err)
	}

	router := mux.NewRouter()
	router.Use(requestTraceMiddleware)

	router.HandleFunc("/Celebrities/All", getAllCelebrities).Methods(http.MethodGet)
	router.HandleFunc("/Celebrities/{id}", getCelebrityByID).Methods(http.MethodGet)
	router.HandleFunc("/Celebrities", createCelebrity).Methods(http.MethodPost)
	router.HandleFunc("/Celebrities/{id}", updateCelebrity).Methods(http.MethodPut)
	router.HandleFunc("/Celebrities/{id}", deleteCelebrity).Methods(http.MethodDelete)

	log.Println("Сервер запущен на http://localhost:3000")
	log.Fatal(http.ListenAndServe(":3000", router))
}

func requestTraceMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
		next.ServeHTTP(w, r)
	})
}

func getAllCelebrities(w http.ResponseWriter, r *http.Request) {
	var celebrities []Celebrity
	if err := db.Find(&celebrities).Error; err != nil {
		log.Println("Ошибка Find:", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(celebrities); err != nil {
		log.Println("Ошибка Encode:", err)
	}
}

func getCelebrityByID(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, convErr := strconv.Atoi(idStr)
	if convErr != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var c Celebrity
	if err := db.First(&c, id).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			log.Printf("Элемент %d не найден", id)
			http.Error(w, "Element not found", http.StatusNotFound)
			return
		}
		log.Println("Ошибка First:", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(c); err != nil {
		log.Println("Ошибка Encode:", err)
	}
}

func createCelebrity(w http.ResponseWriter, r *http.Request) {
	var c Celebrity
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var existing Celebrity
	err := db.First(&existing, c.Id).Error
	if err == nil {
		log.Printf("Конфликт: Id %d уже существует", c.Id)
		http.Error(w, "Conflict: Duplicate Id", http.StatusConflict)
		return
	}
	if !errors.Is(err, gorm.ErrRecordNotFound) {
		log.Println("Ошибка First:", err)
		http.Error(w, "Internal Server Error", http.StatusInternalServerError)
		return
	}

	if err := db.Create(&c).Error; err != nil {
		log.Println("Ошибка Create:", err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	if err := json.NewEncoder(w).Encode(c); err != nil {
		log.Println("Ошибка Encode:", err)
	}
}

func updateCelebrity(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, convErr := strconv.Atoi(idStr)
	if convErr != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	var updatedData Celebrity
	if err := json.NewDecoder(r.Body).Decode(&updatedData); err != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}
	updatedData.Id = 0

	var c Celebrity
	tx := db.Model(&c).Where("id = ?", id).Updates(updatedData)
	if tx.Error != nil {
		log.Println("Ошибка Updates:", tx.Error)
		http.Error(w, tx.Error.Error(), http.StatusInternalServerError)
		return
	}
	if tx.RowsAffected == 0 {
		log.Printf("Не удалось обновить: ID %d не существует", id)
		http.Error(w, "Not Found", http.StatusNotFound)
		return
	}
	fmt.Fprintf(w, "Element with Id %d updated", id)
}

func deleteCelebrity(w http.ResponseWriter, r *http.Request) {
	idStr := mux.Vars(r)["id"]
	id, convErr := strconv.Atoi(idStr)
	if convErr != nil {
		http.Error(w, "Bad Request", http.StatusBadRequest)
		return
	}

	tx := db.Delete(&Celebrity{}, id)
	if tx.Error != nil {
		log.Println("Ошибка Delete:", tx.Error)
		http.Error(w, tx.Error.Error(), http.StatusInternalServerError)
		return
	}
	if tx.RowsAffected == 0 {
		log.Printf("Не удалось удалить: ID %d не существует", id)
		http.Error(w, "Not Found", http.StatusNotFound)
		return
	}
	fmt.Fprintf(w, "Element with Id %d deleted", id)
}
