package main

import (
	"log"
	"net/http"
	"sync"

	"blame/server/api"
	"blame/server/db"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func main() {

	db.Get_db_conn()

	MainRouter := chi.NewRouter()
	MainRouter.Use(middleware.Logger)
	MainRouter.Mount("/", api.Api())
	
	fileServer := http.FileServer(http.Dir("./web"))
    MainRouter.Handle("/", http.StripPrefix("/", fileServer))

	var wg sync.WaitGroup
	wg.Add(1)
	go http.ListenAndServe(":92", MainRouter)
	log.Default().Println("SERVER UP")
	wg.Wait()
}
