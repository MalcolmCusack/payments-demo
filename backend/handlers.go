package main

import (
	"encoding/json"
	"net/http"
)

// PaymentService holds the payments data and provides methods to access it
type PaymentService struct {
	payments []Payment
}

// NewPaymentService creates a new payment service with loaded data
func NewPaymentService(payments []Payment) *PaymentService {
	return &PaymentService{
		payments: payments,
	}
}

// HealthHandler returns a simple health check
func (ps *PaymentService) HealthHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	response := HealthResponse{OK: true}
	json.NewEncoder(w).Encode(response)
}

// PaymentsHandler returns filtered payments
func (ps *PaymentService) PaymentsHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	// Parse query parameters
	params := FilterParams{
		After:     r.URL.Query().Get("after"),
		Before:    r.URL.Query().Get("before"),
		Recipient: r.URL.Query().Get("recipient"),
	}

	// Apply filters
	filtered := FilterPayments(ps.payments, params)

	// Return JSON response
	json.NewEncoder(w).Encode(filtered)
}

// writeJSONError writes a JSON error response
func writeJSONError(w http.ResponseWriter, statusCode int, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	json.NewEncoder(w).Encode(map[string]string{"error": message})
}
