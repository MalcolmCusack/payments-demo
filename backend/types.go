package main

// Payment represents a payment transaction
type Payment struct {
	ID            string `json:"id"`
	Amount        int64  `json:"amount"` // cents
	Currency      string `json:"currency"`
	ScheduledDate string `json:"scheduled_date"` // YYYY-MM-DD
	Recipient     string `json:"recipient"`
}

// PaymentDTO extends Payment with computed fields for API responses
type PaymentDTO struct {
	Payment
	DueWithin24h bool `json:"due_within_24h"`
}

// FilterParams represents query parameters for filtering payments
type FilterParams struct {
	After     string
	Before    string
	Recipient string
}

// HealthResponse represents the health check response
type HealthResponse struct {
	OK bool `json:"ok"`
}
