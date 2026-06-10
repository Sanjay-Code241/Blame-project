package models

import (
	"time"

	"gorm.io/gorm"
)

type Asset struct {
	ID        int `gorm:"primaryKey"`
	Name      string
	Value     float32
	Qty       float32
	Type      string
	Location  string
	CreatedAt time.Time
	UpdatedAt time.Time
	DeletedAt gorm.DeletedAt
}
