// [Input] Installed ordinary app, existing signed-in Chat and configured account model.
// [Output] Cold-launch and background-return receipts for the same model and usable composer.
// [Pos] Read-only iOS regression for HTTP 200 configuration reads stalling before EOF.
import XCTest

@MainActor
final class NativeChatReopenUITests: XCTestCase {
    private func readyModel(_ app: XCUIApplication) throws -> String {
        let model = app.buttons["model-selector-button"]
        let empty = ["Select model: Select model", "选择模型：选择模型"]
        let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            let clock = app.buttons["idle-screen-saver-close"]
            if clock.exists && clock.isHittable { clock.tap() }
            return model.exists && !model.label.isEmpty && !empty.contains(model.label)
                && app.webViews.textViews.firstMatch.exists
                && !app.staticTexts["正在核实上次任务"].exists
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 45), .completed)
        XCTAssertFalse(app.staticTexts["配置暂时无法读取，请重试。"].exists)
        XCTAssertFalse(app.staticTexts["模型设置读取失败，请重新加载后再选择。"].exists)
        XCTAssertFalse(app.buttons.matching(NSPredicate(format: "label IN %@", ["Reload models", "重新读取模型"])).firstMatch.exists)
        return model.label
    }

    func testSignedInChatSurvivesBackgroundAndColdReopen() async throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.inkmemory.mobile")
        app.launch()
        let expected = try readyModel(app)
        let inputs = ProcessInfo.processInfo.environment
        let historyTitle = inputs["INK_REOPEN_THREAD_TITLE"]
        let excerpt = inputs["INK_REOPEN_EXISTING_REPLY"]
        func checkConversation() {
            if let excerpt {
                let reply = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", excerpt)).firstMatch
                XCTAssertTrue(reply.waitForExistence(timeout: 20), "The original reply must remain visible.")
            }
        }
        if let historyTitle {
            let row = app.buttons[historyTitle]
            if row.exists && row.isHittable { row.tap() }
        }
        checkConversation()
        XCUIDevice.shared.press(.home)
        // Let the previous failure's 60-second request timeout elapse outside the app.
        try await Task.sleep(for: .seconds(65))
        app.activate()
        XCTAssertEqual(try readyModel(app), expected)
        checkConversation()
        app.terminate()
        app.launch()
        XCTAssertEqual(try readyModel(app), expected)
        checkConversation()
        let image = XCTAttachment(screenshot: app.screenshot())
        image.name = "signed-in-chat-after-reopen"
        image.lifetime = .keepAlways
        add(image)
    }
}
