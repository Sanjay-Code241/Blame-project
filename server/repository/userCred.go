package repository

import (
	"blame/server/db"
	"blame/server/db/models"
)


func CreateUser(userCred *models.UserCreds){
	user := &models.User{
		Name: userCred.Username,
		Email: &userCred.Username,
	}
	db.Get_db_conn().Create(user)
	userCred.UserID = user.ID
	db.Get_db_conn().Create(userCred)
}
