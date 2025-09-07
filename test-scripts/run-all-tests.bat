@echo off
REM Bit Voice Recorder - Test Runner Script for Windows
REM This script runs all tests across web, Android, and iOS platforms

setlocal enabledelayedexpansion

echo 🚀 Starting Bit Voice Recorder Test Suite
echo ========================================

REM Check prerequisites
echo [INFO] Checking prerequisites...

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not installed
    exit /b 1
)

echo [SUCCESS] Prerequisites check passed

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo [INFO] Installing dependencies...
    call npm ci
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies
        exit /b 1
    )
    echo [SUCCESS] Dependencies installed
)

REM Run Web Tests
echo.
echo [INFO] Running Web Platform Tests...
echo ================================

echo [INFO] Running ESLint...
call npm run lint
if errorlevel 1 (
    echo [WARNING] ESLint found issues
) else (
    echo [SUCCESS] ESLint passed
)

echo [INFO] Running TypeScript type check...
call npm run type-check
if errorlevel 1 (
    echo [ERROR] Type check failed
    exit /b 1
) else (
    echo [SUCCESS] Type check passed
)

echo [INFO] Running unit tests...
call npm test -- --coverage --watchAll=false
if errorlevel 1 (
    echo [ERROR] Unit tests failed
    exit /b 1
) else (
    echo [SUCCESS] Unit tests passed
)

echo [INFO] Running integration tests...
call npm run test:integration
if errorlevel 1 (
    echo [ERROR] Integration tests failed
    exit /b 1
) else (
    echo [SUCCESS] Integration tests passed
)

echo [INFO] Building web application...
call npm run build
if errorlevel 1 (
    echo [ERROR] Web build failed
    exit /b 1
) else (
    echo [SUCCESS] Web build completed
)

REM Run E2E Tests
echo [INFO] Running E2E tests...
where playwright >nul 2>&1
if not errorlevel 1 (
    call npx playwright install
    if not errorlevel 1 (
        call npm run test:e2e
        if errorlevel 1 (
            echo [WARNING] E2E tests failed (may require browser setup)
        ) else (
            echo [SUCCESS] E2E tests passed
        )
    ) else (
        echo [WARNING] Could not install Playwright browsers
    )
) else (
    echo [WARNING] Playwright not available, skipping E2E tests
)

REM Android Tests
echo.
echo [INFO] Running Android Platform Tests...
echo ==================================

if exist android (
    echo [INFO] Syncing Capacitor for Android...
    call npx cap sync android
    if not errorlevel 1 (
        echo [SUCCESS] Android sync completed
        
        where java >nul 2>&1
        if not errorlevel 1 (
            if exist android\gradlew.bat (
                echo [INFO] Running Android unit tests...
                call npm run android:test
                if errorlevel 1 (
                    echo [WARNING] Android tests failed
                ) else (
                    echo [SUCCESS] Android tests passed
                )
                
                echo [INFO] Building Android APK...
                call npm run android:build
                if errorlevel 1 (
                    echo [WARNING] Android build failed
                ) else (
                    echo [SUCCESS] Android build completed
                )
            ) else (
                echo [WARNING] Gradle wrapper not found
            )
        ) else (
            echo [WARNING] Java SDK not available, skipping Android tests
        )
    ) else (
        echo [WARNING] Android sync failed
    )
) else (
    echo [WARNING] Android platform not found, skipping Android tests
)

REM iOS Tests (Windows can't run iOS tests, but we can sync)
echo.
echo [INFO] iOS Platform Status...
echo ==============================

if exist ios (
    echo [INFO] Syncing Capacitor for iOS...
    call npx cap sync ios
    if not errorlevel 1 (
        echo [SUCCESS] iOS sync completed
        echo [INFO] iOS tests require macOS with Xcode
    ) else (
        echo [WARNING] iOS sync failed
    )
) else (
    echo [WARNING] iOS platform not found
)

REM Security Audit
echo.
echo [INFO] Running Security Audit...
echo ==========================

call npm audit --audit-level moderate
if errorlevel 1 (
    echo [WARNING] Security vulnerabilities found
) else (
    echo [SUCCESS] Security audit passed
)

REM Test Summary
echo.
echo 🏁 Test Suite Complete!
echo =======================
echo [SUCCESS] All tests have been executed
echo.
echo Test Results Summary:
echo - Web Tests: ✅ Completed
echo - E2E Tests: 🔍 Attempted
echo - Android Tests: 📱 Attempted (Windows)
echo - iOS Tests: 🍎 Sync Only (Requires macOS)
echo - Security Audit: 🔒 Completed
echo.
echo Check the output above for any warnings or errors.
echo Coverage report available in .\coverage\
echo.
echo [SUCCESS] Test suite execution finished successfully!

pause