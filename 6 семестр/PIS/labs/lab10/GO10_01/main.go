package main

import (
	"database/sql"
	"errors"
	"fmt"
	"log"
	"net/http"

	"github.com/graphql-go/graphql"
	"github.com/graphql-go/handler"
	_ "github.com/microsoft/go-mssqldb"
)

type Celebrity struct {
	Id           int
	FullName     string
	Nationality  string
	ReqPhotoPath string
}

var (
	db            *sql.DB
	celebrityType *graphql.Object
	rootQuery     *graphql.Object
	rootMutation  *graphql.Object
	schema        graphql.Schema
)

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

	if err = buildSchema(); err != nil {
		log.Fatal("Ошибка схемы GraphQL: ", err)
	}

	h := handler.New(&handler.Config{
		Schema:   &schema,
		Pretty:   true,
		GraphiQL: true,
	})

	http.Handle("/graphql", traceMiddleware(h))
	http.Handle("/", http.RedirectHandler("/graphql", http.StatusMovedPermanently))

	log.Println("Сервер запущен на http://localhost:3000/graphql (GraphiQL)")
	log.Fatal(http.ListenAndServe(":3000", nil))
}

func traceMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		log.Printf("Трассировка: %s %s", r.Method, r.URL.Path)
		next.ServeHTTP(w, r)
	})
}

func buildSchema() error {
	celebrityType = graphql.NewObject(graphql.ObjectConfig{ // type
		Name: "Celebrity",
		Fields: graphql.Fields{
			"id": &graphql.Field{
				Type: graphql.NewNonNull(graphql.Int),
			},
			"fullName": &graphql.Field{
				Type: graphql.NewNonNull(graphql.String),
			},
			"nationality": &graphql.Field{
				Type: graphql.NewNonNull(graphql.String),
			},
			"reqPhotoPath": &graphql.Field{
				Type: graphql.NewNonNull(graphql.String),
			},
		},
	})

	celebrityInput := graphql.NewInputObject(graphql.InputObjectConfig{ // create
		Name: "CelebrityInput",
		Fields: graphql.InputObjectConfigFieldMap{
			"id":           &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.Int)},
			"fullName":     &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.String)},
			"nationality":  &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.String)},
			"reqPhotoPath": &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.String)},
		},
	})

	updateInput := graphql.NewInputObject(graphql.InputObjectConfig{ // update
		Name: "CelebrityUpdateInput",
		Fields: graphql.InputObjectConfigFieldMap{
			"fullName":     &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.String)},
			"nationality":  &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.String)},
			"reqPhotoPath": &graphql.InputObjectFieldConfig{Type: graphql.NewNonNull(graphql.String)},
		},
	})

	rootQuery = graphql.NewObject(graphql.ObjectConfig{ // Query
		Name: "Query",
		Fields: graphql.Fields{
			"celebrities": &graphql.Field{
				Type:        graphql.NewList(celebrityType),
				Description: "Вся коллекция (аналог GET /Celebrities/All)",
				Resolve:     resolveAllCelebrities,
			},
			"celebrity": &graphql.Field{
				Type:        celebrityType,
				Description: "Элемент по Id (аналог GET /Celebrities/{id})",
				Args: graphql.FieldConfigArgument{
					"id": &graphql.ArgumentConfig{Type: graphql.NewNonNull(graphql.Int)},
				},
				Resolve: resolveCelebrityByID,
			},
		},
	})

	rootMutation = graphql.NewObject(graphql.ObjectConfig{ // Mutation
		Name: "Mutation",
		Fields: graphql.Fields{
			"createCelebrity": &graphql.Field{
				Type:        celebrityType,
				Description: "Добавить элемент (аналог POST /Celebrities)",
				Args: graphql.FieldConfigArgument{
					"input": &graphql.ArgumentConfig{Type: graphql.NewNonNull(celebrityInput)},
				},
				Resolve: resolveCreateCelebrity,
			},
			"updateCelebrity": &graphql.Field{ //update
				Type:        graphql.String,
				Description: "Изменить элемент (аналог PUT /Celebrities/{id})",
				Args: graphql.FieldConfigArgument{
					"id":    &graphql.ArgumentConfig{Type: graphql.NewNonNull(graphql.Int)},
					"input": &graphql.ArgumentConfig{Type: graphql.NewNonNull(updateInput)},
				},
				Resolve: resolveUpdateCelebrity,
			},
			"deleteCelebrity": &graphql.Field{ //delete
				Type:        graphql.String,
				Description: "Удалить элемент (аналог DELETE /Celebrities/{id})",
				Args: graphql.FieldConfigArgument{
					"id": &graphql.ArgumentConfig{Type: graphql.NewNonNull(graphql.Int)},
				},
				Resolve: resolveDeleteCelebrity,
			},
		},
	})

	var schemaErr error
	schema, schemaErr = graphql.NewSchema(graphql.SchemaConfig{ //Создание схемы GraphQL
		Query:    rootQuery,
		Mutation: rootMutation,
	})
	return schemaErr
}

func scanCelebrity(row interface{ Scan(...any) error }) (Celebrity, error) { //Сканирование данных из строки в структуру
	var c Celebrity
	err := row.Scan(&c.Id, &c.FullName, &c.Nationality, &c.ReqPhotoPath)
	return c, err
}

func celebrityToMap(c Celebrity) map[string]any {
	return map[string]any{
		"id":           c.Id,
		"fullName":     c.FullName,
		"nationality":  c.Nationality,
		"reqPhotoPath": c.ReqPhotoPath,
	}
}

func argInt(v any) (int, error) { // в int
	switch n := v.(type) {
	case int:
		return n, nil
	case int32:
		return int(n), nil
	case int64:
		return int(n), nil
	case float64:
		return int(n), nil
	default:
		return 0, errors.New("invalid integer argument")
	}
}

func argString(v any) (string, error) { // в string
	s, ok := v.(string)
	if !ok {
		return "", errors.New("invalid string argument")
	}
	return s, nil
}

func resolveAllCelebrities(p graphql.ResolveParams) (any, error) { //get all
	rows, err := db.Query("SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities")
	if err != nil {
		log.Println("Ошибка Query:", err)
		return nil, errors.New("Internal Server Error")
	}
	defer rows.Close()

	var list []map[string]any
	for rows.Next() {
		c, scanErr := scanCelebrity(rows)
		if scanErr != nil {
			log.Println("Ошибка Scan:", scanErr)
			continue
		}
		list = append(list, celebrityToMap(c))
	}
	return list, nil
}

func resolveCelebrityByID(p graphql.ResolveParams) (any, error) { //get по айди
	id, err := argInt(p.Args["id"])
	if err != nil {
		return nil, errors.New("Bad Request")
	}
	var c Celebrity
	err = db.QueryRow(
		"SELECT Id, FullName, Nationality, ReqPhotoPath FROM Celebrities WHERE Id = @p1",
		id,
	).Scan(&c.Id, &c.FullName, &c.Nationality, &c.ReqPhotoPath)

	if err == sql.ErrNoRows {
		log.Printf("Элемент с ID %d не найден", id)
		return nil, errors.New("Element not found")
	}
	if err != nil {
		return nil, err
	}
	return celebrityToMap(c), nil
}

func parseCelebrityInput(input any) (Celebrity, error) { //Преобразование входных данных в структуру
	m, ok := input.(map[string]any)
	if !ok {
		return Celebrity{}, errors.New("Bad Request")
	}
	id, err := argInt(m["id"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	fullName, err := argString(m["fullName"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	nationality, err := argString(m["nationality"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	reqPhotoPath, err := argString(m["reqPhotoPath"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	return Celebrity{
		Id:           id,
		FullName:     fullName,
		Nationality:  nationality,
		ReqPhotoPath: reqPhotoPath,
	}, nil
}

func parseUpdateInput(input any) (Celebrity, error) { //Преобразование входных данных в структуру
	m, ok := input.(map[string]any)
	if !ok {
		return Celebrity{}, errors.New("Bad Request")
	}
	fullName, err := argString(m["fullName"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	nationality, err := argString(m["nationality"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	reqPhotoPath, err := argString(m["reqPhotoPath"])
	if err != nil {
		return Celebrity{}, errors.New("Bad Request")
	}
	return Celebrity{
		FullName:     fullName,
		Nationality:  nationality,
		ReqPhotoPath: reqPhotoPath,
	}, nil
}

func resolveCreateCelebrity(p graphql.ResolveParams) (any, error) {
	c, err := parseCelebrityInput(p.Args["input"])
	if err != nil {
		return nil, err
	}

	var exists int
	err = db.QueryRow("SELECT 1 FROM Celebrities WHERE Id = @p1", c.Id).Scan(&exists)
	if err != sql.ErrNoRows {
		if err == nil {
			log.Printf("Конфликт: Id %d уже существует", c.Id)
			return nil, errors.New("Conflict: Duplicate Id")
		}
		return nil, err
	}

	_, err = db.Exec(
		"INSERT INTO Celebrities (Id, FullName, Nationality, ReqPhotoPath) VALUES (@p1, @p2, @p3, @p4)",
		c.Id, c.FullName, c.Nationality, c.ReqPhotoPath,
	)
	if err != nil {
		return nil, err
	}
	return celebrityToMap(c), nil
}

func resolveUpdateCelebrity(p graphql.ResolveParams) (any, error) {
	id, err := argInt(p.Args["id"])
	if err != nil {
		return nil, errors.New("Bad Request")
	}
	updated, err := parseUpdateInput(p.Args["input"])
	if err != nil {
		return nil, err
	}

	result, err := db.Exec(
		"UPDATE Celebrities SET FullName=@p1, Nationality=@p2, ReqPhotoPath=@p3 WHERE Id=@p4",
		updated.FullName, updated.Nationality, updated.ReqPhotoPath, id,
	)
	if err != nil {
		return nil, err
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		log.Printf("Не удалось обновить: ID %d не существует", id)
		return nil, errors.New("Not Found")
	}
	return fmt.Sprintf("Element with Id %d updated", id), nil
}

func resolveDeleteCelebrity(p graphql.ResolveParams) (any, error) {
	id, err := argInt(p.Args["id"])
	if err != nil {
		return nil, errors.New("Bad Request")
	}
	result, err := db.Exec("DELETE FROM Celebrities WHERE Id = @p1", id)
	if err != nil {
		return nil, err
	}

	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		log.Printf("Не удалось удалить: ID %d не существует", id)
		return nil, errors.New("Not Found")
	}
	return fmt.Sprintf("Element with Id %d deleted", id), nil
}
