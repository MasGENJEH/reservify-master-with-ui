package main

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"booking-room-app/config"
	"github.com/brianvoe/gofakeit/v6"
	_ "github.com/lib/pq"
)

const (
	masterSeedCount      = 1000
	transactionSeedCount = 100
)

func truncateString(s string, maxLen int) string {
	runes := []rune(s)
	if len(runes) <= maxLen {
		return s
	}
	return string(runes[:maxLen])
}

func main() {
	cfg, err := config.NewConfig()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.Host, cfg.Port, cfg.User, cfg.Password, cfg.Name)

	db, err := sql.Open(cfg.Driver, dsn)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("Failed to ping database: %v", err)
	}

	log.Println("Successfully connected to database. Starting seeder...")

	gofakeit.Seed(time.Now().UnixNano())

	// 1. Seed Master Data (1000 dummy records each)
	employeeIds := seedEmployees(db)
	facilityIds := seedFacilities(db)
	roomIds := seedRooms(db)

	// 2. Seed Transaction Data (100 dummy records each)
	seedRoomFacilities(db, roomIds, facilityIds)
	seedTransactions(db, employeeIds, roomIds)

	log.Printf("Seeder executed successfully! Master data (%d each) and transaction data (%d each) have been inserted.",
		masterSeedCount, transactionSeedCount)
}
