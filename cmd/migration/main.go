package main

import (
	"booking-room-app/config"
	"database/sql"
	"fmt"
	"log"
	"strings"

	_ "github.com/lib/pq"
)

func ensureDatabaseExists(cfg *config.Config) error {
	adminDSN := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=postgres sslmode=disable",
		cfg.Host, cfg.Port, cfg.User, cfg.Password)

	adminDB, err := sql.Open(cfg.Driver, adminDSN)
	if err != nil {
		return err
	}
	defer adminDB.Close()

	if err := adminDB.Ping(); err != nil {
		return err
	}

	var exists bool
	err = adminDB.QueryRow("SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = $1)", cfg.Name).Scan(&exists)
	if err != nil {
		return err
	}

	if !exists {
		escapedName := strings.ReplaceAll(cfg.Name, `"`, `""`)
		_, err = adminDB.Exec(fmt.Sprintf(`CREATE DATABASE "%s"`, escapedName))
		if err != nil {
			return err
		}
		log.Printf("Database '%s' created.", cfg.Name)
	}

	return nil
}

const migrationSQL = `
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'role_type') THEN
		CREATE TYPE role_type AS ENUM ('employee', 'admin', 'ga');
	END IF;
END $$;

DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_type') THEN
		CREATE TYPE status_type AS ENUM ('available', 'booked', 'unavailable');
	END IF;
END $$;

DO $$
BEGIN
	IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_status') THEN
		CREATE TYPE transaction_status AS ENUM ('pending', 'accepted', 'declined');
	END IF;
END $$;

CREATE TABLE IF NOT EXISTS employees (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	name VARCHAR(50) NOT NULL,
	username VARCHAR(50) UNIQUE NOT NULL,
	password VARCHAR(200) NOT NULL,
	division VARCHAR(50) NOT NULL,
	position VARCHAR(50) NOT NULL,
	role role_type DEFAULT 'employee',
	contact VARCHAR(20) NOT NULL,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS facilities (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	name VARCHAR(100) NOT NULL,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	quantity INT NOT NULL
);

CREATE TABLE IF NOT EXISTS rooms (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	name VARCHAR(100) NOT NULL,
	room_type VARCHAR(100) NOT NULL,
	capacity INT NOT NULL,
	status status_type DEFAULT 'available',
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trx_room_facility (
	id uuid DEFAULT uuid_generate_v4() UNIQUE,
	room_id uuid NOT NULL,
	facility_id uuid NOT NULL,
	quantity INT NOT NULL,
	description TEXT,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (room_id) REFERENCES rooms(id),
	FOREIGN KEY (facility_id) REFERENCES facilities(id)
);

CREATE TABLE IF NOT EXISTS transactions (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	employee_id uuid NOT NULL,
	room_id uuid NOT NULL,
	description TEXT,
	status transaction_status DEFAULT 'pending',
	start_time TIMESTAMP NOT NULL,
	end_time TIMESTAMP NOT NULL,
	created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
	FOREIGN KEY (employee_id) REFERENCES employees(id),
	FOREIGN KEY (room_id) REFERENCES rooms(id)
);
`

func main() {
	cfg, err := config.NewConfig()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	if err := ensureDatabaseExists(cfg); err != nil {
		log.Printf("Warning: Could not verify/create database '%s' automatically: %v", cfg.Name, err)
	}

	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		cfg.Host, cfg.Port, cfg.User, cfg.Password, cfg.Name)

	db, err := sql.Open(cfg.Driver, dsn)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	if err := db.Ping(); err != nil {
		log.Fatalf("Failed to ping database '%s': %v", cfg.Name, err)
	}

	log.Println("Executing idempotent migration queries...")
	if _, err := db.Exec(migrationSQL); err != nil {
		log.Fatalf("Failed to execute migration: %v", err)
	}

	log.Println("Migration completed successfully! All extensions, types, and tables are ready.")
}
