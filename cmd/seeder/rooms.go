package main

import (
	"database/sql"
	"log"

	"github.com/brianvoe/gofakeit/v6"
)

func seedRooms(db *sql.DB) []string {
	log.Println("Seeding Rooms...")

	var insertedIds []string
	roomTypes := []string{"Meeting", "Conference", "Interview", "Event", "Training"}
	statuses := []string{"available", "booked", "unavailable"}

	tx, err := db.Begin()
	if err != nil {
		log.Printf("Failed to start transaction for rooms: %v", err)
		return insertedIds
	}

	stmt, err := tx.Prepare(`
		INSERT INTO rooms(name, room_type, capacity, status, updated_at)
		VALUES($1, $2, $3, $4, CURRENT_TIMESTAMP)
		RETURNING id;
	`)
	if err != nil {
		_ = tx.Rollback()
		log.Printf("Failed to prepare statement for rooms: %v", err)
		return insertedIds
	}
	defer stmt.Close()

	for i := 0; i < masterSeedCount; i++ {
		name := truncateString(gofakeit.Company()+" Room", 100)
		roomType := roomTypes[gofakeit.Number(0, len(roomTypes)-1)]
		capacity := gofakeit.Number(4, 100)
		status := statuses[gofakeit.Number(0, len(statuses)-1)]

		var id string
		if err := stmt.QueryRow(name, roomType, capacity, status).Scan(&id); err != nil {
			log.Printf("Warning: Failed to insert room %s: %v", name, err)
			continue
		}
		insertedIds = append(insertedIds, id)
	}

	if err := tx.Commit(); err != nil {
		log.Printf("Failed to commit rooms transaction: %v", err)
		return insertedIds
	}

	log.Printf("Seeded %d rooms.", len(insertedIds))
	return insertedIds
}
