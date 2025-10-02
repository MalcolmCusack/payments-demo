package main

import (
	"log"
	"net/http"
	"os"
)

func main() {
	// Determine the data file path
	dataPath := "../data/payments.json"
	if len(os.Args) > 1 {
		dataPath = os.Args[1]
	}

	// Load payments data
	payments, err := LoadPayments(dataPath)
	if err != nil {
		log.Fatalf("Failed to load payments: %v", err)
	}

	log.Printf("Loaded %d payments from %s", len(payments), dataPath)

	// Create payment service
	paymentService := NewPaymentService(payments)

	// Setup routes
	http.HandleFunc("/api/health", paymentService.HealthHandler)
	http.HandleFunc("/api/payments", paymentService.PaymentsHandler)

	// Start server
	port := ":8020"
	log.Printf("Starting server on port %s", port)
	log.Printf("Health check: http://localhost%s/api/health", port)
	log.Printf("Payments API: http://localhost%s/api/payments", port)
	
	if err := http.ListenAndServe(port, nil); err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}
