import XCTest

final class AppUITests: XCTestCase {

    var app: XCUIApplication!

    override func setUpWithError() throws {
        // Put setup code here. This method is called before the invocation of each test method in the class.
        
        // In UI tests it is usually best to stop immediately when a failure occurs.
        continueAfterFailure = false
        
        // In UI tests it's important to set the initial state - such as interface orientation - required for your tests before they run. The setUp method is a good place to do this.
        app = XCUIApplication()
    }

    override func tearDownWithError() throws {
        // Put teardown code here. This method is called after the invocation of each test method in the class.
        app = nil
    }

    func testAppLaunches() throws {
        // UI tests must launch the application that they test.
        app.launch()

        // Verify the app launched successfully
        XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 10), "WebView should be present")
    }

    func testWebViewLoadsContent() throws {
        app.launch()
        
        let webView = app.webViews.firstMatch
        XCTAssertTrue(webView.waitForExistence(timeout: 10), "WebView should exist")
        
        // Wait for web content to load
        let expectation = XCTestExpectation(description: "Web content loads")
        
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) {
            expectation.fulfill()
        }
        
        wait(for: [expectation], timeout: 10)
        
        // Basic verification that WebView is interactive
        XCTAssertTrue(webView.isHittable, "WebView should be interactive")
    }

    func testMicrophonePermissionFlow() throws {
        app.launch()
        
        let webView = app.webViews.firstMatch
        XCTAssertTrue(webView.waitForExistence(timeout: 10), "WebView should exist")
        
        // Note: In a real test, you would simulate user interaction to trigger
        // microphone permission request, but this requires specific test setup
        // for permission handling
        
        // Verify app doesn't crash on launch
        XCTAssertTrue(app.state == .runningForeground, "App should be running in foreground")
    }

    func testAppBundleInfo() throws {
        app.launch()
        
        // Verify app bundle information
        let bundleIdentifier = Bundle.main.bundleIdentifier
        XCTAssertEqual(bundleIdentifier, "com.example.bitvoicerecorder", "Bundle identifier should match")
        
        // Verify app display name
        let displayName = Bundle.main.infoDictionary?["CFBundleDisplayName"] as? String ?? 
                         Bundle.main.infoDictionary?["CFBundleName"] as? String
        XCTAssertNotNil(displayName, "App should have a display name")
    }

    func testAppOrientationSupport() throws {
        app.launch()
        
        let webView = app.webViews.firstMatch
        XCTAssertTrue(webView.waitForExistence(timeout: 10), "WebView should exist")
        
        // Test portrait orientation
        XCUIDevice.shared.orientation = .portrait
        sleep(2) // Allow time for orientation change
        
        XCTAssertTrue(webView.exists, "WebView should exist in portrait mode")
        
        // Test landscape orientation if supported
        XCUIDevice.shared.orientation = .landscapeLeft
        sleep(2) // Allow time for orientation change
        
        XCTAssertTrue(webView.exists, "WebView should exist in landscape mode")
        
        // Reset to portrait
        XCUIDevice.shared.orientation = .portrait
    }

    func testAppBackgroundAndForeground() throws {
        app.launch()
        
        let webView = app.webViews.firstMatch
        XCTAssertTrue(webView.waitForExistence(timeout: 10), "WebView should exist")
        
        // Send app to background
        XCUIDevice.shared.press(.home)
        
        // Wait a moment
        sleep(2)
        
        // Bring app back to foreground
        app.activate()
        
        // Verify app is still responsive
        XCTAssertTrue(webView.waitForExistence(timeout: 5), "WebView should still exist after backgrounding")
        XCTAssertTrue(app.state == .runningForeground, "App should be running in foreground")
    }

    func testLaunchPerformance() throws {
        if #available(macOS 10.15, iOS 13.0, tvOS 13.0, watchOS 7.0, *) {
            // This measures how long it takes to launch your application.
            measure(metrics: [XCTApplicationLaunchMetric()]) {
                XCUIApplication().launch()
            }
        }
    }
    
    func testMemoryUsage() throws {
        app.launch()
        
        let webView = app.webViews.firstMatch
        XCTAssertTrue(webView.waitForExistence(timeout: 10), "WebView should exist")
        
        // Let the app settle
        sleep(3)
        
        // Basic memory usage test - app shouldn't crash
        XCTAssertTrue(app.state == .runningForeground, "App should still be running")
    }

    func testWebViewNavigation() throws {
        app.launch()
        
        let webView = app.webViews.firstMatch
        XCTAssertTrue(webView.waitForExistence(timeout: 10), "WebView should exist")
        
        // Wait for content to load
        sleep(5)
        
        // Verify WebView is loaded and responsive
        XCTAssertTrue(webView.isHittable, "WebView should be hittable")
        
        // Basic interaction test (tap on WebView)
        webView.tap()
        
        // App should still be responsive
        XCTAssertTrue(app.state == .runningForeground, "App should remain responsive")
    }
}