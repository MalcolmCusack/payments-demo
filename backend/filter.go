package main

import (
	"strings"
	"time"
)

// FilterPayments applies filters to the payments list
func FilterPayments(payments []Payment, params FilterParams) []PaymentDTO {
	var filtered []PaymentDTO

	for _, payment := range payments {
		// scheduled date is after the after date
		if !matchesAfter(payment.ScheduledDate, params.After) {
			continue
		}
		// scheduled date is before the before date
		if !matchesBefore(payment.ScheduledDate, params.Before) {
			continue
		}
		// recipient  contains the search term
		if !matchesRecipient(payment.Recipient, params.Recipient) {
			continue
		}

		// Convert to DTO and add to results
		filtered = append(filtered, ConvertToDTO(payment))
	}

	return filtered
}

// matchesAfter checks if payment date is after the specified date
func matchesAfter(scheduledDate, after string) bool {
	if after == "" {
		return true
	}

	// convert the scheduled date to a time.Time
	scheduled, err := time.Parse("2006-01-02", scheduledDate)
	if err != nil {
		return false
	}

	afterDate, err := time.Parse("2006-01-02", after)
	if err != nil {
		return false
	}

	// scheduled date is after the after date
	return scheduled.After(afterDate)
}

// matchesBefore checks if payment date is before the specified date
func matchesBefore(scheduledDate, before string) bool {
	if before == "" {
		return true
	}

	scheduled, err := time.Parse("2006-01-02", scheduledDate)
	if err != nil {
		return false
	}

	beforeDate, err := time.Parse("2006-01-02", before)
	if err != nil {
		return false
	}

	return scheduled.Before(beforeDate)
}

// matchesRecipient checks if recipient contains the search term (case-insensitive)
func matchesRecipient(recipient, searchTerm string) bool {
	if searchTerm == "" {
		return true
	}

	return strings.Contains(strings.ToLower(recipient), strings.ToLower(searchTerm))
}
