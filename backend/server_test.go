package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestHealthHandler(t *testing.T) {
	// Create a test payment service
	payments := []Payment{}
	service := NewPaymentService(payments)

	// Create a request
	req, err := http.NewRequest("GET", "/api/health", nil)
	if err != nil {
		t.Fatal(err)
	}

	// Create a ResponseRecorder
	rr := httptest.NewRecorder()

	// Call the handler
	service.HealthHandler(rr, req)

	// Check the status code
	if status := rr.Code; status != http.StatusOK {
		t.Errorf("handler returned wrong status code: got %v want %v", status, http.StatusOK)
	}

	// Check the response body contains the expected JSON
	var response HealthResponse
	if err := json.Unmarshal(rr.Body.Bytes(), &response); err != nil {
		t.Errorf("handler returned invalid JSON: %v", err)
	}
	if !response.OK {
		t.Errorf("handler returned unexpected response: got %v want true", response.OK)
	}

	// Check CORS headers
	if rr.Header().Get("Access-Control-Allow-Origin") != "*" {
		t.Errorf("missing CORS header")
	}
}

func TestPaymentsHandler(t *testing.T) {
	// Create test payments
	payments := []Payment{
		{ID: "test_001", Amount: 1000, Currency: "USD", ScheduledDate: "2025-01-15", Recipient: "Test User"},
		{ID: "test_002", Amount: 2000, Currency: "USD", ScheduledDate: "2025-01-16", Recipient: "Test Corp"},
		{ID: "test_003", Amount: 3000, Currency: "USD", ScheduledDate: "2025-01-17", Recipient: "Another User"},
	}

	service := NewPaymentService(payments)

	tests := []struct {
		name           string
		url            string
		expectedCount  int
		expectedStatus int
	}{
		{
			name:           "get all payments",
			url:            "/api/payments",
			expectedCount:  3,
			expectedStatus: http.StatusOK,
		},
		{
			name:           "filter by recipient",
			url:            "/api/payments?recipient=Test",
			expectedCount:  2,
			expectedStatus: http.StatusOK,
		},
		{
			name:           "filter by date after",
			url:            "/api/payments?after=2025-01-15",
			expectedCount:  2,
			expectedStatus: http.StatusOK,
		},
		{
			name:           "filter by date before",
			url:            "/api/payments?before=2025-01-16",
			expectedCount:  1,
			expectedStatus: http.StatusOK,
		},
		{
			name:           "combined filters",
			url:            "/api/payments?after=2025-01-15&recipient=Test",
			expectedCount:  2,
			expectedStatus: http.StatusOK,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req, err := http.NewRequest("GET", tt.url, nil)
			if err != nil {
				t.Fatal(err)
			}

			rr := httptest.NewRecorder()
			service.PaymentsHandler(rr, req)

			if status := rr.Code; status != tt.expectedStatus {
				t.Errorf("handler returned wrong status code: got %v want %v", status, tt.expectedStatus)
			}

			// Check CORS headers
			if rr.Header().Get("Access-Control-Allow-Origin") != "*" {
				t.Errorf("missing CORS header")
			}
		})
	}
}

func TestIsDueWithin24h(t *testing.T) {
	now := time.Now().UTC()
	
	tests := []struct {
		name           string
		scheduledDate  string
		expectedResult bool
	}{
		{
			name:           "today should be due within 24h",
			scheduledDate:  now.Format("2006-01-02"),
			expectedResult: true,
		},
		{
			name:           "tomorrow should be due within 24h",
			scheduledDate:  now.Add(24 * time.Hour).Format("2006-01-02"),
			expectedResult: true,
		},
		{
			name:           "day after tomorrow should not be due within 24h",
			scheduledDate:  now.Add(48 * time.Hour).Format("2006-01-02"),
			expectedResult: false,
		},
		{
			name:           "yesterday should not be due within 24h",
			scheduledDate:  now.Add(-24 * time.Hour).Format("2006-01-02"),
			expectedResult: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := IsDueWithin24h(tt.scheduledDate)
			if result != tt.expectedResult {
				t.Errorf("IsDueWithin24h(%s) = %v, want %v", tt.scheduledDate, result, tt.expectedResult)
			}
		})
	}
}

func TestFilterFunctions(t *testing.T) {
	tests := []struct {
		name     string
		function func(string, string) bool
		param1   string
		param2   string
		expected bool
	}{
		{
			name:     "matchesAfter - empty after param",
			function: matchesAfter,
			param1:   "2025-01-15",
			param2:   "",
			expected: true,
		},
		{
			name:     "matchesAfter - date after",
			function: matchesAfter,
			param1:   "2025-01-16",
			param2:   "2025-01-15",
			expected: true,
		},
		{
			name:     "matchesAfter - date before",
			function: matchesAfter,
			param1:   "2025-01-14",
			param2:   "2025-01-15",
			expected: false,
		},
		{
			name:     "matchesBefore - empty before param",
			function: matchesBefore,
			param1:   "2025-01-15",
			param2:   "",
			expected: true,
		},
		{
			name:     "matchesBefore - date before",
			function: matchesBefore,
			param1:   "2025-01-14",
			param2:   "2025-01-15",
			expected: true,
		},
		{
			name:     "matchesBefore - date after",
			function: matchesBefore,
			param1:   "2025-01-16",
			param2:   "2025-01-15",
			expected: false,
		},
		{
			name:     "matchesRecipient - empty recipient param",
			function: matchesRecipient,
			param1:   "John Doe",
			param2:   "",
			expected: true,
		},
		{
			name:     "matchesRecipient - case insensitive match",
			function: matchesRecipient,
			param1:   "John Doe",
			param2:   "john",
			expected: true,
		},
		{
			name:     "matchesRecipient - no match",
			function: matchesRecipient,
			param1:   "John Doe",
			param2:   "Jane",
			expected: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := tt.function(tt.param1, tt.param2)
			if result != tt.expected {
				t.Errorf("%s(%s, %s) = %v, want %v", tt.name, tt.param1, tt.param2, result, tt.expected)
			}
		})
	}
}
