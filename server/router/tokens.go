package routers

import (
	"blame/server/db"
	"blame/server/db/models"
	smartcontracts "blame/server/sc"
	utils "blame/server/utils"
	"encoding/json"
	"net/http"

	"github.com/go-chi/chi/v5"
)

func TokenApi() *chi.Mux {
	apiRouter := chi.NewRouter()
	apiRouter.Get("/", func(w http.ResponseWriter, r *http.Request) {
		db := db.Get_db_conn()
		var allTxns = []models.Token{}

		db.Preload("Asset").Where("owner_id = ?", r.Context().Value("userid")).Find(&allTxns)

		utils.Response(w, &utils.RespBody{
			Status: true,
			Data:   allTxns,
		})
	})

	apiRouter.Post("/", func(w http.ResponseWriter, r *http.Request) {
		db := db.Get_db_conn()

		reqData := struct {
			Asset_ID  int  `json:"asset_id,omitempty"`
			Tok_ID    *int `json:"tok_id,omitempty"`
			Asset     string
			Is_Delete *bool `json:"is_delete,omitempty`
		}{}

		// json.Unmarshal([]byte(r.Body.Read()),&reqData)
		err := json.NewDecoder(r.Body).Decode(&reqData)
		if err != nil {
			println(err.Error())
			utils.Response(w, &utils.RespBody{
				Status: true,
				Error:  err.Error(),
			})
			return
		}

		if reqData.Tok_ID != nil && reqData.Is_Delete != nil && *reqData.Is_Delete {
			sql := db.Delete(&models.Token{}, uint(*reqData.Tok_ID))
			utils.Response(w, &utils.RespBody{
				Status: true,
				Data:   sql.RowsAffected,
			})
			return
		}

		ast := models.Asset{}
		db.Where("id = ?", reqData.Asset_ID).First(&ast)

		key := (&smartcontracts.AssetToken{}).Encode(ast)

		userid := r.Context().Value("userid")

		var res = db.Create(&models.Token{
			Owner_ID:  userid.(uint),
			AssetID:   reqData.Asset_ID,
			Token_Key: key,
			Status:    true,
		})

		if res.Error != nil {
			utils.Response(w, &utils.RespBody{
				Status: false,
				Data:   res.Error.Error(),
			})
			return
		}

		utils.Response(w, &utils.RespBody{
			Status: true,
		})
	})

	return apiRouter
}
