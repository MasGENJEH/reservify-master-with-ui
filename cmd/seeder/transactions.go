package main

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"github.com/brianvoe/gofakeit/v6"
)

func seedTransactions(db *sql.DB, employeeIds []string, roomIds []string) {
	log.Println("Seeding Transactions...")

	if len(employeeIds) == 0 || len(roomIds) == 0 {
		log.Println("Skipping Transactions seeder due to missing employees or rooms")
		return
	}

	tx, err := db.Begin()
	if err != nil {
		log.Printf("Failed to start transaction for transactions: %v", err)
		return
	}

	stmt, err := tx.Prepare(`
		INSERT INTO transactions(employee_id, room_id, description, status, start_time, end_time, updated_at)
		VALUES($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP);
	`)
	if err != nil {
		_ = tx.Rollback()
		log.Printf("Failed to prepare statement for transactions: %v", err)
		return
	}
	defer stmt.Close()

	statuses := []string{"pending", "accepted", "declined"}
	purposes := []string{
		"Sprint Planning",
		"Client Presentation",
		"Quarterly Review",
		"Technical Interview",
		"Team Sync",
		"Product Workshop",
		"Budget Discussion",
		"Architecture Review",
	}

	now := time.Now()
	inserted := 0
	for i := 0; i < transactionSeedCount; i++ {
		eId := employeeIds[gofakeit.Number(0, len(employeeIds)-1)]
		rId := roomIds[gofakeit.Number(0, len(roomIds)-1)]

		dayOffset := gofakeit.Number(-30, 30)
		startHour := gofakeit.Number(8, 16)
		durationHours := gofakeit.Number(1, 4)

		baseDay := now.AddDate(0, 0, dayOffset)
		startTime := time.Date(baseDay.Year(), baseDay.Month(), baseDay.Day(), startHour, 0, 0, 0, baseDay.Location())
		endTime := startTime.Add(time.Duration(durationHours) * time.Hour)

		status := statuses[gofakeit.Number(0, len(statuses)-1)]
		purpose := purposes[gofakeit.Number(0, len(purposes)-1)]
		desc := fmt.Sprintf("%s #%d - %s", purpose, i+1, gofakeit.BS())

		if _, err := stmt.Exec(eId, rId, desc, status, startTime, endTime); err != nil {
			log.Printf("Warning: Failed to insert transaction: %v", err)
			continue
		}
		inserted++
	}

	if err := tx.Commit(); err != nil {
		log.Printf("Failed to commit transactions: %v", err)
		return
	}

	log.Printf("Seeded %d transactions.", inserted)
}
