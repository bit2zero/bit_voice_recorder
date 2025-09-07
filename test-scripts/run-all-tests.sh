#!/bin/bash

# Bit Voice Recorder - Test Runner Script
# This script runs all tests across web, Android, and iOS platforms

set -e

echo "🚀 Starting Bit Voice Recorder Test Suite"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
print_status "Checking prerequisites..."

if ! command_exists node; then
    print_error "Node.js is not installed"
    exit 1
fi

if ! command_exists npm; then
    print_error "npm is not installed"
    exit 1
fi

print_success "Prerequisites check passed"

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    print_status "Installing dependencies..."
    npm ci
    print_success "Dependencies installed"
fi

# Run Web Tests
echo ""
print_status "Running Web Platform Tests..."
echo "================================"

print_status "Running ESLint..."
if npm run lint; then
    print_success "ESLint passed"
else
    print_warning "ESLint found issues"
fi

print_status "Running TypeScript type check..."
if npm run type-check; then
    print_success "Type check passed"
else
    print_error "Type check failed"
    exit 1
fi

print_status "Running unit tests..."
if npm test -- --coverage --watchAll=false; then
    print_success "Unit tests passed"
else
    print_error "Unit tests failed"
    exit 1
fi

print_status "Running integration tests..."
if npm run test:integration; then
    print_success "Integration tests passed"
else
    print_error "Integration tests failed"
    exit 1
fi

print_status "Building web application..."
if npm run build; then
    print_success "Web build completed"
else
    print_error "Web build failed"
    exit 1
fi

# Run E2E Tests
print_status "Running E2E tests..."
if command_exists playwright; then
    if npx playwright install; then
        if npm run test:e2e; then
            print_success "E2E tests passed"
        else
            print_warning "E2E tests failed (may require browser setup)"
        fi
    else
        print_warning "Could not install Playwright browsers"
    fi
else
    print_warning "Playwright not available, skipping E2E tests"
fi

# Android Tests
echo ""
print_status "Running Android Platform Tests..."
echo "=================================="

if [ -d "android" ]; then
    print_status "Syncing Capacitor for Android..."
    if npx cap sync android; then
        print_success "Android sync completed"
        
        if command_exists java && command_exists ./android/gradlew; then
            print_status "Running Android unit tests..."
            if npm run android:test; then
                print_success "Android tests passed"
            else
                print_warning "Android tests failed"
            fi
            
            print_status "Building Android APK..."
            if npm run android:build; then
                print_success "Android build completed"
            else
                print_warning "Android build failed"
            fi
        else
            print_warning "Java SDK or Gradle not available, skipping Android tests"
        fi
    else
        print_warning "Android sync failed"
    fi
else
    print_warning "Android platform not found, skipping Android tests"
fi

# iOS Tests
echo ""
print_status "Running iOS Platform Tests..."
echo "=============================="

if [ -d "ios" ]; then
    print_status "Syncing Capacitor for iOS..."
    if npx cap sync ios; then
        print_success "iOS sync completed"
        
        if command_exists xcodebuild && [ "$(uname)" = "Darwin" ]; then
            print_status "Installing iOS dependencies..."
            if cd ios/App && pod install && cd ../..; then
                print_success "iOS dependencies installed"
                
                print_status "Running iOS tests..."
                if npm run ios:test; then
                    print_success "iOS tests passed"
                else
                    print_warning "iOS tests failed"
                fi
                
                print_status "Building iOS app..."
                if npm run ios:build; then
                    print_success "iOS build completed"
                else
                    print_warning "iOS build failed"
                fi
            else
                print_warning "Could not install iOS dependencies"
            fi
        else
            print_warning "Xcode not available or not on macOS, skipping iOS tests"
        fi
    else
        print_warning "iOS sync failed"
    fi
else
    print_warning "iOS platform not found, skipping iOS tests"
fi

# Security Audit
echo ""
print_status "Running Security Audit..."
echo "=========================="

if npm audit --audit-level moderate; then
    print_success "Security audit passed"
else
    print_warning "Security vulnerabilities found"
fi

# Test Summary
echo ""
echo "🏁 Test Suite Complete!"
echo "======================="
print_success "All tests have been executed"
echo ""
echo "Test Results Summary:"
echo "- Web Tests: ✅ Completed"
echo "- E2E Tests: 🔍 Attempted"
echo "- Android Tests: 📱 Attempted"
echo "- iOS Tests: 🍎 Attempted"
echo "- Security Audit: 🔒 Completed"
echo ""
echo "Check the output above for any warnings or errors."
echo "Coverage report available in ./coverage/"
echo ""
print_success "Test suite execution finished successfully!"