package api

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"blame/server/db"
	"blame/server/db/models"
	"blame/server/repository"
	"blame/server/router"

	// "blame/server/smart_contracts"

	utils "blame/server/utils"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	// middleware "github.com/go-chi/chi/v5/middleware"
)

func Api() *chi.Mux {
	router := chi.NewRouter()
	router.Use(Auth)
	router.Use(handleCors)

	api := ApiRoute()
	api.Mount("/login", Login())
	api.Mount("/transfer", routers.TransferApi())
	api.Mount("/token", routers.TokenApi())

	router.Mount("/api", api)
	return router
}

func handleCors(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Set headers to allow all origins
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		w.Header().Set("Access-Control-Allow-Credentials", "true")

		// Check for preflight (OPTIONS) requests
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		// Call the next handler
		next.ServeHTTP(w, r)
	})
}

func Login() *chi.Mux {
	router := chi.NewRouter()

	router.Post("/", func(w http.ResponseWriter, r *http.Request) {

		var reqData = &struct {
			Username string
			Password string
		}{}

		json.NewDecoder(r.Body).Decode(reqData)

		var userCred = models.UserCreds{}
		res := db.Get_db_conn().Where("username = ? OR password = ?", reqData.Username, reqData.Password).Find(&userCred)

		//check new user
		if userCred.Username == "" && userCred.Password == "" {
			userCred.Password = reqData.Password
			userCred.Username = reqData.Username
			repository.CreateUser(&userCred)
		} else if userCred.Username != reqData.Username ||
			userCred.Password != reqData.Password ||
			res.RowsAffected == 0 {

			utils.Response(w, &utils.RespBody{
				Status: false,
				Error:  "Invalid Credentials",
			})
			return
		}

		// var errRes string
		// errRes = "Cannot use inactive token"
		// errRes = "Cannot use your own token"
		// errRes = "Token not generated for you"
		// errRes = "Invalid Token"
		uuid := uuid.NewString()
		userCred.Auth = uuid
		go db.Get_db_conn().Updates(userCred)

		cookie := http.Cookie{
			Name:    "auth",
			Expires: time.Now().Add(time.Hour),
			Value:   uuid,
			Path:    "/",
		}
		http.SetCookie(w, &cookie)
		utils.Response(w, &utils.RespBody{
			Status: true,
			Data:   userCred,
		})
	})

	return router
}

func Auth(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ck, err := r.Cookie("auth")
		if err == nil && ck != nil && r.URL.Path != "/api/login" {

			user := models.UserCreds{}
			dbTxn := db.Get_db_conn().Where("auth = ?", ck.Value).First(&user)

			if dbTxn.RowsAffected == 0 {
				w.WriteHeader(http.StatusUnauthorized)
				utils.Response(w, &utils.RespBody{
					Status: false,
				})
				return
			}

			ctx := context.WithValue(r.Context(), "userid", user.ID)
			r = r.WithContext(ctx)
		}
		next.ServeHTTP(w, r)
	})
}

func ApiRoute() *chi.Mux {
	apiRouter := chi.NewRouter()

	apiRouter.Post("/login", func(w http.ResponseWriter, r *http.Request) {
		authKey := "sgrt3453"
		res := map[string]interface{}{
			"auth": authKey,
		}
		obj, err := json.Marshal(res)
		if err != nil {

		}
		w.Write(obj)
	})

	apiRouter.Post("/asset", func(w http.ResponseWriter, r *http.Request) {

		type reqDataStc struct {
			Name     string  `json:"name"`
			Qty      float32 `json:"qty"`
			Value    float32 `json:"value"`
			Type     string  `json:"type"`
			Location string  `json:"location"`
		}

		reqData := &reqDataStc{}

		err := json.NewDecoder(r.Body).Decode(reqData)
		if err != nil {
			println(err.Error())
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		asst := models.Asset{
			Name:     reqData.Name,
			Qty:      reqData.Qty,
			Value:    reqData.Value,
			Location: reqData.Location,
			Type:     reqData.Type,
		}

		db := db.Get_db_conn()
		result := db.Create(&asst)

		db.Create(&models.Transactions{
			Payer:       r.Context().Value("userid").(uint),
			Beneficiary: r.Context().Value("userid").(uint),
			AssetID:     (asst.ID),
		})

		if result.Error != nil {
			utils.Response(w, &utils.RespBody{
				Status: false,
				Error:  result.Error.Error(),
			})
		} else {
			utils.Response(w, &utils.RespBody{
				Status: true,
				Data:   asst,
			})
		}

		go repository.Set(r.Context().Value("userid").(uint))
	})

	apiRouter.Get("/assets", func(w http.ResponseWriter, r *http.Request) {
		userid := r.Context().Value("userid")

		result := repository.Get(userid.(uint))

		// go repository.Set(userid.(uint))

		utils.Response(w, &utils.RespBody{
			Status: true,
			Data:   result,
		})
	})

	apiRouter.Get("/transactions", func(w http.ResponseWriter, r *http.Request) {
		db := db.Get_db_conn()
		allTxns := []models.Transactions{}
		db.Find(&allTxns)

		res := map[string]interface{}{
			"status": "OK",
			"data":   allTxns,
		}
		obj, err := json.Marshal(res)
		if err != nil {
		}
		w.Write(obj)
	})

	apiRouter.Post("/transactions", func(w http.ResponseWriter, r *http.Request) {
		db := db.Get_db_conn()
		allTxns := []models.Transactions{}
		db.Find(&allTxns)

		res := map[string]any{
			"status": "OK",
			"data":   allTxns,
		}
		obj, err := json.Marshal(res)
		if err != nil {
		}
		w.Write(obj)
	})

	apiRouter.Get("/reports", func(w http.ResponseWriter, r *http.Request) {
		db := db.Get_db_conn()
		allTxns := []models.Transactions{}
		db.Find(&allTxns)

	})

	apiRouter.Get("/trends", func(w http.ResponseWriter, r *http.Request) {
		qtype := r.URL.Query().Get("type")
		userid := r.Context().Value("userid").(uint)
		var data any

		if qtype == "asset" {
			data = repository.GetHistory(r.Context().Value("userid").(uint))
		} else {
			data = repository.GetTxns(userid)
		}

		utils.Response(w, &utils.RespBody{
			Status: true,
			Data:   data,
		})
	})

	return apiRouter
}
