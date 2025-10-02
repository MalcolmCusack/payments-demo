# Payments Demo

A full-stack application for viewing and filtering pending payments with real-time updates. Built with Go backend and React TypeScript frontend.

## Features

- **Backend API**: Go server with filtering by recipient, date range, and due-within-24h highlighting
- **Frontend UI**: React TypeScript with Tailwind CSS, TanStack Query/Table for data management
- **Real-time Filtering**: Debounced search with instant results
- **Payment Highlighting**: Visual indicators for payments due within 24 hours
- **Total Calculations**: Dynamic totals across filtered results
- **Comprehensive Testing**: Unit and integration tests for both backend and frontend

## Architecture

```
├── backend/           # Go API server
│   ├── main.go       # Server entry point
│   ├── types.go      # Data structures
│   ├── loader.go     # JSON data loading
│   ├── filter.go     # Filtering logic
│   ├── handlers.go   # HTTP handlers
│   └── server_test.go # Tests
├── frontend/         # React TypeScript app
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── lib/       # API client & types
│   │   └── __tests__/ # Frontend tests
│   └── package.json
├── data/
│   └── payments.json # Sample payment data
└── README.md
```

## Quick Start

### Prerequisites

- Go 1.22+
- Node.js 20.19+ (or 22.12+)
- npm

### Backend

```bash
cd backend
go mod tidy
go run .
```

The backend will start on `http://localhost:8020`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### Full Stack

Run both servers simultaneously:

```bash
# Terminal 1: Backend
cd backend && go run .

# Terminal 2: Frontend  
cd frontend && npm run dev
```

Or to start both at once:

```bash
./start.sh
```

Visit `http://localhost:5173` to see the application.

## API Endpoints

### Health Check
```
GET /api/health
Response: {"ok": true}
```

### Get Payments
```
GET /api/payments?after=2025-01-15&before=2025-01-20&recipient=John

Query Parameters:
- after: Filter payments scheduled after this date (YYYY-MM-DD)
- before: Filter payments scheduled before this date (YYYY-MM-DD)  
- recipient: Filter by recipient name (case-insensitive substring)

Response: Array of PaymentDTO objects with due_within_24h computed
```

## Development

### Backend Development

```bash
cd backend

# Run tests
go test -v

# Run with custom data file
go run . ../data/custom-payments.json

# Build binary
go build -o payments-server .
```

### Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Run tests with UI
npm run test:ui

# Lint code
npm run lint
```

## Testing

### Backend Tests

The backend includes comprehensive tests for:
- HTTP handlers (health, payments)
- Filtering logic (date ranges, recipient search)
- Due-within-24h computation
- CORS headers

```bash
cd backend
go test -v
```

### Frontend Tests

The frontend includes tests for:
- Component rendering
- Loading states
- Error handling
- Filter interactions

```bash
cd frontend
npm test
```

### Test both at the same time

```bash
./test.sh
```

## Data Format

Payments are stored in JSON format with the following structure:

```json
{
  "id": "txn_001",
  "amount": 5000,
  "currency": "USD", 
  "scheduled_date": "2025-01-15",
  "recipient": "John Doe"
}
```

- `amount`: Integer cents for precision
- `scheduled_date`: YYYY-MM-DD format (UTC)
- `due_within_24h`: Computed field added by API

## Features in Detail

### Filtering
- **Recipient**: Case-insensitive substring search with 300ms debounce
- **Date Range**: Filter by `after` and/or `before` dates
- **Combined**: All filters work together (AND logic)

### Payment Highlighting
- Payments due within 24 hours are highlighted with:
  - Red left border on table rows
  - "Due Soon" badge in status column

### Total Calculations
- Dynamic totals shown in footer
- Separate totals by currency
- Updates automatically with filters

### Responsive Design
- Mobile-friendly table with horizontal scroll
- Responsive filter layout
- Clean, modern UI with Tailwind CSS

## Stretch Goals

### CDK Infrastructure (Optional)
```bash
cd infra
npm install
npm run build
# Deploy with: cdk deploy
```

## Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 8020 (backend) and 5173 (frontend) are available
2. **CORS errors**: Backend includes CORS headers for local development
3. **Build failures**: Ensure Node.js version meets requirements (20.19+ or 22.12+)
4. **Go module issues**: Run `go mod tidy` in backend directory

### Debug Mode

Backend logs:
```bash
go run . 2>&1 | tee backend.log
```

Frontend dev tools:
- Open browser dev tools
- Check Network tab for API calls
- React Query DevTools available in development

