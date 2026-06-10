package models

import (
	"time"

	"gorm.io/gorm"
)

type Transactions struct {
	gorm.Model
	Asset       Asset `gorm:"foreignKey:AssetID"`
	ID          uint  `gorm:"primaryKey" json:"id"`
	AssetID     int   `json:"asset_id"`
	Payer       uint
	Beneficiary uint
	Txn_ID      string
	CreatedAt   time.Time
	UpdatedAt   time.Time
	TxnType     string `gorm:"-"`
}
