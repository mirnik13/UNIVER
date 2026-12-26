package main

import (
	"database/sql"
	"log"
	"net/http"

	"GO11_01/api"

	_ "github.com/microsoft/go-mssqldb"
)

//go:generate go run github.com/oapi-codegen/oapi-codegen/v2/cmd/oapi-codegen@v2.5.0 -config oapi-codegen.yaml openapi.yaml

func main() {
	connString := "sqlserver://sa:1111@localhost:1433?database=Lab5DB&encrypt=disable"
	db, err := sql.Open("sqlserver", connString)
	if err != nil {
		log.Fatal("Ошибка конфигурации БД: ", err)
	}
	defer db.Close()

	if err = db.Ping(); err != nil {
		log.Fatal("БД недоступна: ", err)
	}
	log.Println("Успешное подключение к базе данных MSSQL")

	mux := http.NewServeMux()
	registerOpenAPIRoutes(mux)

	server := &CelebrityServer{db: db} //инициализация сервера
	_ = api.HandlerWithOptions(server, api.StdHTTPServerOptions{
		BaseRouter:  mux,
		Middlewares: []api.MiddlewareFunc{traceMiddleware},
	})

	log.Println("Сервер запущен на http://localhost:3000")
	log.Println("OpenAPI UI: http://localhost:3000/swagger")
	log.Println("Спецификация: http://localhost:3000/openapi.yaml")
	log.Fatal(http.ListenAndServe(":3000", mux))
}

func traceMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
		next.ServeHTTP(w, r)
	})
}
