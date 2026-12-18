// [Sync] 2026-12-18: target the isolated QA bundle and wait for its first output token.
// [Input] Simulator qualification app with a deterministic Chat provider and the production WidgetKit extension.
// [Output] System-surface and destination screenshots, with a tap from the real task card back to the originating conversation.
// [Pos] Lock Screen Live Activity acceptance using the existing Chat composer, SpringBoard and accessibility.

import XCTest

@MainActor
final class TaskLockCardUITests: XCTestCase {
    private func screenshot(_ name: String) {
        let image = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        image.name = name
        image.lifetime = .keepAlways
        add(image)
    }

    private func openCoverSheet(_ system: XCUIApplication) {
        let start = system.coordinate(withNormalizedOffset: CGVector(dx: 0.23, dy: 0.005))
        let finish = system.coordinate(withNormalizedOffset: CGVector(dx: 0.23, dy: 0.86))
        start.press(forDuration: 0.1, thenDragTo: finish)
    }

    func testTapSystemTaskCardOpensOriginalChat() throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.inkmemory.mobile.uitests")
        let system = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        app.launch()
        let input = app.webViews.textViews.firstMatch
        XCTAssertTrue(input.waitForExistence(timeout: 65), app.debugDescription)
        let newChat = app.buttons.matching(NSPredicate(format: "label IN %@", ["New chat", "新建对话"])).firstMatch
        XCTAssertTrue(newChat.waitForExistence(timeout: 5), app.debugDescription)
        newChat.tap()
        XCTAssertTrue(input.waitForExistence(timeout: 10))
        input.tap()
        let message = "Prepare my morning notes"
        input.typeText(message)
        let send = app.buttons.matching(NSPredicate(format: "label IN %@", ["Send message", "发送消息", "发送"])).firstMatch
        XCTAssertTrue(send.waitForExistence(timeout: 5))
        send.tap()
        let output = app.staticTexts["PREPARE"]
        XCTAssertTrue(output.waitForExistence(timeout: 25), app.debugDescription)
        let hide = app.buttons.matching(NSPredicate(format: "label IN %@", ["Hide keyboard", "收起键盘", "隐藏键盘"])).firstMatch
        if hide.exists && hide.isHittable { hide.tap() }
        newChat.tap()
        XCTAssertFalse(output.exists, "The task must be running in a different conversation.")
        XCUIDevice.shared.press(.home)
        XCTAssertTrue(system.wait(for: .runningForeground, timeout: 8))
        openCoverSheet(system)
        let candidates = system.descendants(matching: .any).matching(NSPredicate(
            format: "identifier == %@ OR label CONTAINS %@ OR label CONTAINS %@",
            "ink-task-lock-card", "正在处理", "正在执行"))
        let card = candidates.firstMatch
        XCTAssertTrue(card.waitForExistence(timeout: 12), system.debugDescription)
        let allow = system.buttons.matching(NSPredicate(format: "label IN %@", ["允许", "Allow"])).firstMatch
        if allow.exists && allow.isHittable {
            allow.tap()
            let dismissed = XCTNSPredicateExpectation(predicate: NSPredicate(format: "exists == false"), object: allow)
            XCTAssertEqual(XCTWaiter.wait(for: [dismissed], timeout: 5), .completed)
            XCTAssertTrue(card.waitForExistence(timeout: 8), system.debugDescription)
        }
        screenshot("01-system-task-card")
        card.tap()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 12))
        XCTAssertTrue(app.staticTexts[message].waitForExistence(timeout: 18), app.debugDescription)
        screenshot("02-original-chat-after-card-tap")
        XCUIDevice.shared.press(.home)
        XCTAssertTrue(system.wait(for: .runningForeground, timeout: 8))
        openCoverSheet(system)
        XCTAssertTrue(card.waitForExistence(timeout: 8), system.debugDescription)
    }
}
