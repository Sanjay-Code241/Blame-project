package db

import (
	Models "blame/server/db/models"
	"fmt"
	"log"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

var dbClient *gorm.DB

func Get_db_conn() *gorm.DB {

	if dbClient != nil {
		return dbClient
	}

	pass := ""
	user := "root"
	dbURL := "127.0.0.1"
	port := 3306
	dbName := "blame"

	dsn := user + ":" + pass + "@tcp(" + dbURL + ":" + fmt.Sprint(port) + ")/" + dbName + "?charset=utf8&parseTime=True&loc=Local"

	db, err := gorm.Open(mysql.New(mysql.Config{
		DSN: dsn,
	}), &gorm.Config{
		Logger: logger.Default,
	})
	if err != nil {
		log.Fatal(err)
	}

	log.Default().Println("DB Connected : " + dbURL)

	db.AutoMigrate(
		&Models.User{},
		&Models.Asset{},
		&Models.UserCreds{},
		&Models.AssetHistory{},
		&Models.Token{},
		&Models.Transactions{},
	)

	dbClient = db
	return db
}
