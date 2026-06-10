package models

import (
	"encoding/json"
	"time"

	"gorm.io/gorm"
)

type Token struct {
	gorm.Model
	Asset     Asset     `gorm:"foreignKey:AssetID"`
	ID        uint      `gorm:"primaryKey" json:"id"`
	AssetID   int      `json:"asset_id"`
	Owner_ID  uint       `json:"owner_id"`
	Token_Key string    `json:"token_key"`
	Status    bool      `json:"status"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (ms Token) MarshalJSON() ([]byte, error) {
	return json.Marshal(struct {
		ID        uint
		Asset_ID  int
		Owner_ID  uint
		Token_Key string
		Status    bool
		Asset     Asset
		CreatedAt string
		UpdatedAt string
	}{
		ID:        ms.ID,
		Asset_ID:  ms.AssetID,
		Owner_ID:  ms.Owner_ID,
		Token_Key: ms.Token_Key,
		Status:    ms.Status,
		Asset:     ms.Asset,
		CreatedAt: ms.CreatedAt.GoString(),
		UpdatedAt: ms.UpdatedAt.GoString(),
	})
}
