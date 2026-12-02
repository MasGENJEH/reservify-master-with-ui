package main

import (
	"database/sql"
	"log"

	"github.com/brianvoe/gofakeit/v6"
)

func seedFacilities(db *sql.DB) []string {
	log.Println("Seeding Facilities...")

	var insertedIds []string

	tx, err := db.Begin()
	if err != nil {
		log.Printf("Failed to start transaction for facilities: %v", err)
		return insertedIds
	}

	stmt, err := tx.Prepare(`
		INSERT INTO facilities(name, quantity, updated_at)
		VALUES($1, $2, CURRENT_TIMESTAMP)
		RETURNING id;
	`)
	if err != nil {
		_ = tx.Rollback()
		log.Printf("Failed to prepare statement for facilities: %v", err)
		return insertedIds
	}
	defer stmt.Close()

	// Ensure some standard facilities
	standardFacs := []string{"Projector", "Whiteboard", "TV Monitor", "Sound System", "Video Conference Kit"}
	for _, fName := range standardFacs {
		var id string
		if err := stmt.QueryRow(fName, gofakeit.Number(1, 20)).Scan(&id); err != nil {
			log.Printf("Warning: Failed to insert standard facility %s: %v", fName, err)
			continue
		}
		insertedIds = append(insertedIds, id)
	}

	remaining := masterSeedCount - len(standardFacs)
	for i := 0; i < remaining; i++ {
		name := truncateString(gofakeit.Noun()+" "+gofakeit.Color(), 100)
		quantity := gofakeit.Number(1, 50)

		var id string
		if err := stmt.QueryRow(name, quantity).Scan(&id); err != nil {
			log.Printf("Warning: Failed to insert facility %s: %v", name, err)
			continue
		}
		insertedIds = append(insertedIds, id)
	}

	if err := tx.Commit(); err != nil {
		log.Printf("Failed to commit facilities transaction: %v", err)
		return insertedIds
	}

	log.Printf("Seeded %d facilities.", len(insertedIds))
	return insertedIds
}
