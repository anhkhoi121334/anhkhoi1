#!/bin/bash

# WhisperLive Startup Script
# This script helps you get started with WhisperLive

set -e

echo "🎤 Welcome to WhisperLive!"
echo "=========================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip first."
    exit 1
fi

echo "✅ Python and pip found"

# Install dependencies
echo "📦 Installing dependencies..."
pip3 install -r requirements.txt

echo "✅ Dependencies installed"

# Check if we want to use Docker
if [ "$1" = "--docker" ]; then
    echo "🐳 Starting WhisperLive with Docker..."
    
    if ! command -v docker &> /dev/null; then
        echo "❌ Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo "❌ Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    echo "🚀 Starting services with Docker Compose..."
    docker-compose -f docker-compose.whisperlive.yml up --build
    
else
    echo "🚀 Starting WhisperLive server..."
    echo "📝 Server will be available at: http://localhost:8000"
    echo "🌐 Web client will be available at: http://localhost:8080 (if using Docker)"
    echo ""
    echo "To use the web client:"
    echo "1. Open whisper_live_web_client.html in your browser"
    echo "2. Click 'Connect' to connect to the server"
    echo "3. Click 'Start Recording' to begin speech recognition"
    echo ""
    echo "To use the Python client:"
    echo "1. Open another terminal"
    echo "2. Run: python3 whisper_live_client.py"
    echo ""
    echo "Press Ctrl+C to stop the server"
    echo ""
    
    # Start the server
    python3 whisper_live_server.py
fi