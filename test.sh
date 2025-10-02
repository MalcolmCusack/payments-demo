#!/bin/bash

# Payments Demo - Run all tests

echo "🧪 Running Payments Demo Tests..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✅ $2${NC}"
    else
        echo -e "${RED}❌ $2${NC}"
    fi
}

# Test backend
echo ""
echo "🔧 Testing Backend..."
cd backend
if go test -v; then
    print_status 0 "Backend tests passed"
else
    print_status 1 "Backend tests failed"
    exit 1
fi

# Test frontend
echo ""
echo "🎨 Testing Frontend..."
cd ../frontend
if npm test -- --run; then
    print_status 0 "Frontend tests passed"
else
    print_status 1 "Frontend tests failed"
    exit 1
fi

# Test API endpoints
echo ""
echo "🌐 Testing API Endpoints..."

# Start backend in background
cd ../backend
go run . &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Test health endpoint
if curl -s http://localhost:8020/api/health | grep -q '"ok":true'; then
    print_status 0 "Health endpoint working"
else
    print_status 1 "Health endpoint failed"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Test payments endpoint
if curl -s http://localhost:8020/api/payments | grep -q '"id"'; then
    print_status 0 "Payments endpoint working"
else
    print_status 1 "Payments endpoint failed"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Test filtering
if curl -s "http://localhost:8020/api/payments?recipient=John" | grep -q '"recipient":"John Doe"'; then
    print_status 0 "Filtering endpoint working"
else
    print_status 1 "Filtering endpoint failed"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

# Stop backend
kill $BACKEND_PID 2>/dev/null

echo ""
echo -e "${GREEN}🎉 All tests passed!${NC}"
echo ""
echo "To start the application:"
echo "  ./start.sh"
echo ""
echo "Or manually:"
echo "  Backend:  cd backend && go run ."
echo "  Frontend: cd frontend && npm run dev"
