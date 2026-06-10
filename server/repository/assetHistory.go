package repository

import (
	"blame/server/db"
	"blame/server/db/models"
	"fmt"
)

type History struct {
	ID          int
	Asset_ID    string
	Payer       string
	Beneficiary string
	Txn_ID      string
	Name        string
	Value       float32
	Qty         float32
	Type        string
	Location    string
}

func Get(userId uint) []History {
	db := db.Get_db_conn()

	result := []History{}
	sql := `SELECT *, beneficiary AS owner
	FROM (
		SELECT asset_id, beneficiary, ROW_NUMBER() OVER (PARTITION BY asset_id ORDER BY updated_at DESC) as rn
		FROM transactions
	) tmp
	JOIN assets ON tmp.asset_id = assets.id
	WHERE rn = %s AND beneficiary = %d;`

	sql = fmt.Sprintf(sql, "1", userId)
	db.Raw(sql).Scan(&result)

	return result
}

func Set(userId uint) {
	histList := Get(userId)
	AstHist := models.AssetHistory{UserId: userId}
	for _, v := range histList {
		AstHist.Qty += v.Qty
		AstHist.Value += v.Value
	}
	db.Get_db_conn().Create(&AstHist)
}

func GetHistory(userId uint) []models.AssetHistory {
	AstHist := []models.AssetHistory{}
	db.Get_db_conn().Where("user_id = ?", userId).Find(&AstHist)
	return AstHist
}

func GetTxns(userid uint) []models.Transactions {
	trfs := []models.Transactions{}
	db.Get_db_conn().Preload("Asset").
		Where("beneficiary = ? OR payer = ? AND `beneficiary` <> `payer`", userid, userid).
		Find(&trfs)

	for i := range trfs {
		if trfs[i].Payer == userid {
			trfs[i].TxnType = "Sell"
		} else {
			trfs[i].TxnType = "Buy"
		}
	}

	return trfs
}
