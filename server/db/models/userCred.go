package models

import "time"

type UserCreds struct {
	ID        uint
	UserID    uint
	Password  string
	Username  string
	Auth      string
	CreatedAt time.Time
	UpdatedAt time.Time
}
