package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"time"
)

// LoadPayments reads and parses the payments JSON file
func LoadPayments(dataPath string) ([]Payment, error) {
	// Get the absolute path to the data file
	absPath, err := filepath.Abs(dataPath)
	if err != nil {
		return nil, fmt.Errorf("failed to get absolute path: %w", err)
	}

	// Read the file
	data, err := os.ReadFile(absPath)
	if err != nil {
		return nil, fmt.Errorf("failed to read payments file: %w", err)
	}

	// Parse JSON
	var payments []Payment
	if err := json.Unmarshal(data, &payments); err != nil {
		return nil, fmt.Errorf("failed to parse payments JSON: %w", err)
	}

	return payments, nil
}

// IsDueWithin24h checks if a payment is due within the next 24 hours
func IsDueWithin24h(scheduledDate string) bool {
	// Parse the scheduled date as midnight UTC
	scheduled, err := time.Parse("2006-01-02", scheduledDate)
	if err != nil {
		return false
	}

	now := time.Now().UTC()
	tomorrow := now.Add(24 * time.Hour)

	// Payment is due within 24h if it's scheduled between now and tomorrow
	// Since we're dealing with dates (not times), we need to check if the scheduled date
	// is today or tomorrow
	return scheduled.Equal(now.Truncate(24*time.Hour)) || scheduled.Equal(tomorrow.Truncate(24*time.Hour))
}

// ConvertToDTO converts a Payment to PaymentDTO with computed fields
func ConvertToDTO(payment Payment) PaymentDTO {
	return PaymentDTO{
		Payment:      payment,
		DueWithin24h: IsDueWithin24h(payment.ScheduledDate),
	}
}
