#!/bin/bash

# Development startup script for Inngest Pipeline Dashboard
# This script starts all required development servers

echo "🚀 Starting Inngest Pipeline Dashboard Development Environment"
echo "============================================================="

# Check if required tools are available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 22+ first."
    exit 1
fi

if ! command -v npx &> /dev/null; then
    echo "❌ npx is not available. Please ensure Node.js is properly installed."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Install dependencies if not already installed
if [ ! -d "api/node_modules" ]; then
    echo "📦 Installing API dependencies..."
    cd api && npm install && cd ..
fi

if [ ! -d "web/node_modules" ]; then
    echo "📦 Installing Web dependencies..."
    cd web && npm install && cd ..
fi

echo ""
echo "🎯 Starting development servers..."
echo ""

# Function to cleanup background processes
cleanup() {
    echo ""
    echo "🛑 Shutting down development servers..."
    
    # Kill all background jobs
    jobs -p | xargs -r kill 2>/dev/null
    
    # Kill processes on specific ports as backup
    lsof -ti:8288 | xargs -r kill -9 2>/dev/null
    lsof -ti:3000 | xargs -r kill -9 2>/dev/null  
    lsof -ti:5173 | xargs -r kill -9 2>/dev/null
    
    echo "✅ All servers stopped."
    exit 0
}

# Set up trap for cleanup
trap cleanup SIGINT SIGTERM EXIT

# Start Inngest dev server
echo "🔧 Starting Inngest dev server..."
npx inngest-cli@latest dev > inngest.log 2>&1 &
INNGEST_PID=$!
echo "   Inngest PID: $INNGEST_PID (logs in inngest.log)"

# Wait a moment for Inngest to start
sleep 2

# Start API server
echo "🖥️  Starting API server..."
cd api
npm run dev > ../api.log 2>&1 &
API_PID=$!
cd ..
echo "   API PID: $API_PID (logs in api.log)"

# Wait a moment for API to start
sleep 2

# Start web app
echo "🌐 Starting web application..."
cd web
npm run dev > ../web.log 2>&1 &
WEB_PID=$!
cd ..
echo "   Web PID: $WEB_PID (logs in web.log)"

# Wait for servers to start
echo ""
echo "⏳ Waiting for servers to start..."
sleep 5

echo ""
echo "✅ All servers started successfully!"
echo ""
echo "📊 Development URLs:"
echo "  • Web Dashboard: http://localhost:5173"
echo "  • API Server: http://localhost:3000"
echo "  • API Health: http://localhost:3000/health"  
echo "  • Inngest Dashboard: http://localhost:8288"
echo ""
echo "📋 Process Information:"
echo "  • Inngest PID: $INNGEST_PID"
echo "  • API PID: $API_PID"
echo "  • Web PID: $WEB_PID"
echo ""
echo "📄 Log files:"
echo "  • Inngest logs: inngest.log"
echo "  • API logs: api.log"
echo "  • Web logs: web.log"
echo ""
echo "🧪 To test API endpoints manually, run: ./test-endpoints.sh"
echo ""
echo "💡 Use 'tail -f [logfile]' to view live logs"
echo "   Example: tail -f web.log"
echo ""
echo "Press Ctrl+C to stop all servers..."

# Wait for all background processes
wait
