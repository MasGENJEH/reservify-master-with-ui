package main

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	"github.com/brianvoe/gofakeit/v6"
)

func seedEmployees(db *sql.DB) []string {
	log.Println("Seeding Employees...")

	var insertedIds []string

	var hashedPassword string
	if err := db.QueryRow("SELECT crypt($1, gen_salt('bf'))", "password123").Scan(&hashedPassword); err != nil {
		log.Fatalf("Failed to hash default password: %v", err)
	}

	// Maintain admin and ga_user for login purposes
	basicEmployees := []struct {
		Name, Username, Role, Division, Position, Contact string
	}{
		{"Admin User", "admin", "admin", "IT", "System Administrator", "081234567890"},
		{"General Affairs", "ga_user", "ga", "Operations", "GA Officer", "081234567891"},
	}

	for _, emp := range basicEmployees {
		var id string
		err := db.QueryRow(`
			INSERT INTO employees(name, username, password, role, division, position, contact, updated_at)
			VALUES($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
			ON CONFLICT (username) DO UPDATE SET name = EXCLUDED.name
			RETURNING id;
		`, emp.Name, emp.Username, hashedPassword, emp.Role, emp.Division, emp.Position, emp.Contact).Scan(&id)

		if err != nil {
			_ = db.QueryRow("SELECT id FROM employees WHERE username = $1", emp.Username).Scan(&id)
		}
		if id != "" {
			insertedIds = append(insertedIds, id)
		}
	}

	tx, err := db.Begin()
	if err != nil {
		log.Printf("Failed to start transaction for employees: %v", err)
		return insertedIds
	}

	stmt, err := tx.Prepare(`
		INSERT INTO employees(name, username, password, role, division, position, contact, updated_at)
		VALUES($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)
		RETURNING id;
	`)
	if err != nil {
		_ = tx.Rollback()
		log.Printf("Failed to prepare statement for employees: %v", err)
		return insertedIds
	}
	defer stmt.Close()

	roles := []string{"employee", "employee", "employee", "admin", "ga"}
	divisions := []string{"IT", "HR", "Finance", "Marketing", "Operations"}
	batchTag := time.Now().Unix() % 100000

	insertedDummy := 0
	for i := 0; i < masterSeedCount; i++ {
		name := truncateString(gofakeit.Name(), 50)
		username := truncateString(fmt.Sprintf("%s_%d_%d", truncateString(gofakeit.Username(), 30), batchTag, i+1), 50)
		role := roles[gofakeit.Number(0, len(roles)-1)]
		division := divisions[gofakeit.Number(0, len(divisions)-1)]
		position := truncateString(gofakeit.JobTitle(), 50)
		contact := truncateString(gofakeit.Phone(), 20)

		var id string
		if err := stmt.QueryRow(name, username, hashedPassword, role, division, position, contact).Scan(&id); err != nil {
			log.Printf("Warning: Failed to insert employee %s: %v", username, err)
			continue
		}
		insertedIds = append(insertedIds, id)
		insertedDummy++
	}

	if err := tx.Commit(); err != nil {
		log.Printf("Failed to commit employees transaction: %v", err)
		return insertedIds
	}

	log.Printf("Seeded %d dummy employees (plus %d default accounts).", insertedDummy, len(basicEmployees))
	return insertedIds
}
