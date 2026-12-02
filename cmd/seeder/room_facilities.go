package main

import (
	"database/sql"
	"fmt"
	"log"

	"github.com/brianvoe/gofakeit/v6"
)

func seedRoomFacilities(db *sql.DB, roomIds []string, facilityIds []string) {
	log.Println("Seeding Room Facilities...")

	if len(roomIds) == 0 || len(facilityIds) == 0 {
		log.Println("Skipping Room Facilities seeder due to missing rooms or facilities")
		return
	}

	tx, err := db.Begin()
	if err != nil {
		log.Printf("Failed to start transaction for room facilities: %v", err)
		return
	}

	stmt, err := tx.Prepare(`
		INSERT INTO trx_room_facility(room_id, facility_id, quantity, description, updated_at)
		VALUES($1, $2, $3, $4, CURRENT_TIMESTAMP);
	`)
	if err != nil {
		_ = tx.Rollback()
		log.Printf("Failed to prepare statement for room facilities: %v", err)
		return
	}
	defer stmt.Close()

	inserted := 0
	for i := 0; i < transactionSeedCount; i++ {
		rId := roomIds[gofakeit.Number(0, len(roomIds)-1)]
		fId := facilityIds[gofakeit.Number(0, len(facilityIds)-1)]
		quantity := gofakeit.Number(1, 5)
		desc := fmt.Sprintf("Facility assignment #%d - %s", i+1, gofakeit.Sentence(4))

		if _, err := stmt.Exec(rId, fId, quantity, desc); err != nil {
			log.Printf("Warning: Failed to insert room facility: %v", err)
			continue
		}
		inserted++
	}

	if err := tx.Commit(); err != nil {
		log.Printf("Failed to commit room facilities transaction: %v", err)
		return
	}

	log.Printf("Seeded %d room facilities.", inserted)
}
