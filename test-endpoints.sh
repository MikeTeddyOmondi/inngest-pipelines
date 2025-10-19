#!/bin/bash

# Test script for Inngest Pipeline API endpoints
# Run this after starting the API server with: npm run dev

API_URL="http://localhost:3000"

echo "🧪 Testing Inngest Pipeline API endpoints..."
echo "=============================================="

# Test 1: Health Check
echo "1. Testing health check endpoint..."
curl -s -w "Status: %{http_code}\n" "$API_URL/health" | head -2
echo ""

# Test 2: User Registration
echo "2. Testing user registration workflow..."
curl -s -w "Status: %{http_code}\n" \
  -X POST "$API_URL/api/trigger/user/register" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-123",
    "email": "test@example.com",
    "name": "Test User"
  }' | head -2
echo ""

# Test 3: Data Processing
echo "3. Testing data processing workflow..."
curl -s -w "Status: %{http_code}\n" \
  -X POST "$API_URL/api/trigger/data/process" \
  -H "Content-Type: application/json" \
  -d '{
    "recordId": "record-123",
    "type": "analytics",
    "payload": {"metric": "test", "value": 100}
  }' | head -2
echo ""

# Test 4: Report Generation
echo "4. Testing report generation workflow..."
curl -s -w "Status: %{http_code}\n" \
  -X POST "$API_URL/api/trigger/report/generate" \
  -H "Content-Type: application/json" \
  -d '{
    "reportId": "report-123",
    "userId": "user-123",
    "reportType": "monthly",
    "dateRange": {
      "start": "2024-01-01T00:00:00Z",
      "end": "2024-01-31T23:59:59Z"
    }
  }' | head -2
echo ""

# Test 5: Inngest Functions Endpoint
echo "5. Testing Inngest functions endpoint..."
curl -s -w "Status: %{http_code}\n" "$API_URL/api/inngest" | head -2
echo ""

echo "✅ All tests completed!"
echo ""
echo "Next steps:"
echo "1. Start the Inngest dev server: npx inngest-cli@latest dev"
echo "2. Start the API server: cd api && npm run dev"
echo "3. Start the web app: cd web && npm run dev"
echo "4. Open http://localhost:5173 to use the dashboard"
echo "5. Monitor workflows at http://localhost:8288"