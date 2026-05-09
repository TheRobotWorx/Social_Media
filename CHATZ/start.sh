#!/bin/bash

# CHATZ - Quick Start Script for Mac/Linux

echo ""
echo "========================================"
echo "  CHATZ - The Better Discord Platform"
echo "  Starting Backend Server..."
echo "========================================"
echo ""

# Check if Node is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from: https://nodejs.org/"
    exit 1
fi

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start the server
echo ""
echo "Starting server on http://localhost:5000"
echo ""
node server/server.js
