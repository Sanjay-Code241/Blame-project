package routers

import (
	"blame/server/db"
	"blame/server/db/models"
	"blame/server/repository"
	smartcontracts "blame/server/sc"
	utils "blame/server/utils"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
)

func TransferApi() *chi.Mux {

	router := chi.NewRouter()

	router.Get("/", func(w http.ResponseWriter, r *http.Request) {
		trfs := []models.Transactions{}
		userid := r.Context().Value("userid").(uint)
		db.Get_db_conn().Preload("Asset").Where("beneficiary = ?", userid).Or("payer = ?", userid).Not("beneficiary = ?", "payer").Find(&trfs)

		for i := range trfs {
			if trfs[i].Payer == userid {
				trfs[i].TxnType = "Sell"
			} else {
				trfs[i].TxnType = "Buy"
			}
		}

		utils.Response(w, &utils.RespBody{
			Status: true,
			Data:   trfs,
		})
	})

	router.Post("/", func(w http.ResponseWriter, r *http.Request) {
		astok := smartcontracts.AssetToken{}

		var reqData = &struct {
			Tok *string `json:"tok"`
		}{}

		json.NewDecoder(r.Body).Decode(reqData)

		ast, err := astok.Decoded(*reqData.Tok)

		if err != nil || ast == nil {
			fmt.Println(err.Error())
			return
		}

		tok := models.Token{}
		buyerId := r.Context().Value("userid").(uint)
		db.Get_db_conn().Where("token_key = ?", *reqData.Tok).First(&tok)

		if tok.Owner_ID == buyerId {
			utils.Response(w, &utils.RespBody{
				Status: false,
				Error:  "You can't buy your own token",
			})
			return
		}

		db.Get_db_conn().Create(&models.Transactions{
			AssetID:     tok.AssetID,
			Beneficiary: r.Context().Value("userid").(uint),
			Payer:       tok.Owner_ID,
			Txn_ID:      uuid.NewString(),
		})

		tok.Status = false
		db.Get_db_conn().Save(tok)

		utils.Response(w, &utils.RespBody{
			Status: true,
			Data:   *ast,
		})

		go repository.Set(r.Context().Value("userid").(uint))
	})

	return router
}
