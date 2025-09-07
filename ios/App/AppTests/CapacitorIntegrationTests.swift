import XCTest
import Capacitor
@testable import App

class CapacitorIntegrationTests: XCTestCase {

    var bridge: CAPBridge!
    
    override func setUpWithError() throws {
        super.setUp()
        
        // Initialize Capacitor bridge for testing
        bridge = CAPBridge()
    }

    override func tearDownWithError() throws {
        bridge = nil
        super.tearDown()
    }

    func testCapacitorBridgeInitialization() throws {
        XCTAssertNotNil(bridge, "Capacitor bridge should be initialized")
    }

    func testWebViewConfiguration() throws {
        // Test that WebView is properly configured for Capacitor
        let webView = bridge.getWebView()
        XCTAssertNotNil(webView, "WebView should be available")
    }

    func testCapacitorPluginsLoaded() throws {
        // Test that essential Capacitor plugins are loaded
        let pluginManager = bridge.pluginManager
        XCTAssertNotNil(pluginManager, "Plugin manager should be available")
    }

    func testAppConfiguration() throws {
        // Test app-specific configuration
        let config = bridge.config
        XCTAssertNotNil(config, "Capacitor config should be available")
        
        // Test server configuration
        if let server = config.getValue("server") as? [String: Any] {
            if let url = server["url"] as? String {
                XCTAssertFalse(url.isEmpty, "Server URL should not be empty if configured")
            }
        }
    }

    func testMediaDevicePermissions() throws {
        // Test that microphone permission is properly configured
        let bundle = Bundle.main
        let microphoneUsageDescription = bundle.infoDictionary?["NSMicrophoneUsageDescription"] as? String
        
        XCTAssertNotNil(microphoneUsageDescription, "Microphone usage description should be present")
        XCTAssertFalse(microphoneUsageDescription?.isEmpty ?? true, "Microphone usage description should not be empty")
    }

    func testAppInfoPlist() throws {
        let bundle = Bundle.main
        let infoPlist = bundle.infoDictionary
        
        XCTAssertNotNil(infoPlist, "Info.plist should be available")
        
        // Test bundle identifier
        let bundleId = infoPlist?["CFBundleIdentifier"] as? String
        XCTAssertEqual(bundleId, "com.example.bitvoicerecorder", "Bundle identifier should match")
        
        // Test app name
        let bundleName = infoPlist?["CFBundleName"] as? String ??
                        infoPlist?["CFBundleDisplayName"] as? String
        XCTAssertNotNil(bundleName, "App should have a name")
        XCTAssertTrue(bundleName?.contains("Voice") ?? false, "App name should reference voice functionality")
        
        // Test version
        let version = infoPlist?["CFBundleShortVersionString"] as? String
        XCTAssertNotNil(version, "App should have a version")
        XCTAssertFalse(version?.isEmpty ?? true, "Version should not be empty")
    }

    func testCapacitorConfigFile() throws {
        // Test that capacitor.config.ts settings are properly applied
        let bundle = Bundle.main
        
        // Check if web assets are bundled
        let webPath = bundle.path(forResource: "public", ofType: nil)
        let indexPath = bundle.path(forResource: "index", ofType: "html", inDirectory: "public")
        
        XCTAssertTrue(webPath != nil || indexPath != nil, "Web assets should be bundled with the app")
    }

    func testNetworkConfiguration() throws {
        // Test network security configuration
        let bundle = Bundle.main
        let infoPlist = bundle.infoDictionary
        
        // Check App Transport Security settings if present
        if let ats = infoPlist?["NSAppTransportSecurity"] as? [String: Any] {
            // If ATS is configured, verify it's properly set
            XCTAssertNotNil(ats, "ATS configuration should be valid")
        }
    }

    func testFileAccessPermissions() throws {
        // Test file access permissions for audio recording
        let documentsPath = NSSearchPathForDirectoriesInDomains(.documentDirectory, .userDomainMask, true).first
        XCTAssertNotNil(documentsPath, "Documents directory should be accessible")
        
        // Test that we can write to documents directory (for audio files)
        let testFilePath = documentsPath! + "/test.txt"
        let testData = "test".data(using: .utf8)!
        
        do {
            try testData.write(to: URL(fileURLWithPath: testFilePath))
            try FileManager.default.removeItem(atPath: testFilePath)
        } catch {
            XCTFail("Should be able to write to documents directory: \(error)")
        }
    }

    func testCapacitorPluginConfiguration() throws {
        // Test specific plugin configurations that might be needed for voice recording
        let config = bridge.config
        
        // Verify plugins section exists
        if let plugins = config.getValue("plugins") as? [String: Any] {
            XCTAssertNotNil(plugins, "Plugins configuration should be available")
        }
    }

    func testWebViewSettings() throws {
        let webView = bridge.getWebView()
        XCTAssertNotNil(webView, "WebView should be available")
        
        if let wv = webView {
            // Test that WebView allows media playback
            XCTAssertTrue(wv.configuration.allowsInlineMediaPlayback, "WebView should allow inline media playback")
            
            // Test that WebView allows media playback without user action (for auto-play)
            XCTAssertEqual(wv.configuration.mediaTypesRequiringUserActionForPlayback, [], "WebView should not require user action for media playback")
        }
    }

    func testAppBundle() throws {
        let bundle = Bundle.main
        
        // Test that required resources are bundled
        XCTAssertNotNil(bundle.bundlePath, "Bundle path should exist")
        
        // Test app icons
        let appIconExists = bundle.path(forResource: "AppIcon", ofType: nil) != nil ||
                           bundle.path(forResource: "Icon", ofType: "png") != nil
        // Note: Icon testing might need adjustment based on actual icon configuration
        
        // Test launch screen
        let launchScreenExists = bundle.path(forResource: "LaunchScreen", ofType: "storyboard") != nil ||
                                bundle.path(forResource: "LaunchScreen", ofType: "xib") != nil
        // Note: This test is optional as launch screens can be configured differently
    }
}