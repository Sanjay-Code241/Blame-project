package models

import (
	"time"

	"gorm.io/gorm"
)

type AssetHistory struct {
	ID        int `gorm:"primaryKey"`
	Qty       float32
	Value     float32
	UserId    uint
	CreatedAt time.Time
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt
}
