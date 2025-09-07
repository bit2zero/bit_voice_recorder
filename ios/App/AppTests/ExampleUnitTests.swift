import XCTest
@testable import App

class ExampleUnitTests: XCTestCase {

    override func setUpWithError() throws {
        // Put setup code here. This method is called before the invocation of each test method in the class.
    }

    override func tearDownWithError() throws {
        // Put teardown code here. This method is called after the invocation of each test method in the class.
    }

    func testExample() throws {
        // Basic arithmetic test
        let result = 2 + 2
        XCTAssertEqual(result, 4, "Basic arithmetic should work")
    }

    func testStringConcatenation() throws {
        let appName = "Bit" + " Voice " + "Recorder"
        XCTAssertEqual(appName, "Bit Voice Recorder", "String concatenation should work")
    }

    func testArrayOperations() throws {
        var recordings: [String] = []
        recordings.append("Recording 1")
        recordings.append("Recording 2")
        
        XCTAssertEqual(recordings.count, 2, "Array should have 2 elements")
        XCTAssertTrue(recordings.contains("Recording 1"), "Array should contain Recording 1")
        XCTAssertTrue(recordings.contains("Recording 2"), "Array should contain Recording 2")
    }

    func testDateFormatting() throws {
        let date = Date(timeIntervalSince1970: 1640995200) // 2022-01-01 00:00:00 UTC
        let formatter = DateFormatter()
        formatter.dateStyle = .medium
        formatter.timeZone = TimeZone(abbreviation: "UTC")
        
        let formattedDate = formatter.string(from: date)
        XCTAssertFalse(formattedDate.isEmpty, "Formatted date should not be empty")
    }

    func testRecordingNameGeneration() throws {
        let recordingName = generateRecordingName()
        
        XCTAssertTrue(recordingName.hasPrefix("Recording"), "Recording name should start with 'Recording'")
        XCTAssertFalse(recordingName.isEmpty, "Recording name should not be empty")
    }

    func testFileSizeFormatting() throws {
        let sizeInBytes = 1024
        let formattedSize = formatFileSize(bytes: sizeInBytes)
        
        XCTAssertEqual(formattedSize, "1 KB", "1024 bytes should format to 1 KB")
    }

    func testTimeFormatting() throws {
        let seconds = 125 // 2:05
        let formattedTime = formatTime(seconds: seconds)
        
        XCTAssertEqual(formattedTime, "02:05", "125 seconds should format to 02:05")
    }

    func testPerformanceExample() throws {
        // This is an example of a performance test case.
        self.measure {
            // Put the code you want to measure the time of here.
            let _ = (0...1000).map { $0 * 2 }
        }
    }
    
    // MARK: - Helper Methods
    
    private func generateRecordingName() -> String {
        let formatter = DateFormatter()
        formatter.dateStyle = .short
        formatter.timeStyle = .medium
        return "Recording \(formatter.string(from: Date()))"
    }
    
    private func formatFileSize(bytes: Int) -> String {
        let formatter = ByteCountFormatter()
        formatter.allowedUnits = [.useKB, .useMB, .useGB]
        formatter.countStyle = .file
        return formatter.string(fromByteCount: Int64(bytes))
    }
    
    private func formatTime(seconds: Int) -> String {
        let minutes = seconds / 60
        let remainingSeconds = seconds % 60
        return String(format: "%02d:%02d", minutes, remainingSeconds)
    }
}