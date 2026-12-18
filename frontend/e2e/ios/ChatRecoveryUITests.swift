// [Sync] 2026-12-18: launch only the QA app and verify streamed content separately from task status.
// [Sync] 2026-12-18: send the restored draft, verify its saved reply and reopen the original Thread again.
// [Input] Installed recovery qualification copy on an isolated iOS Simulator.
// [Output] Original Chat controls observed across Home, navigation, Stop and termination.
// [Pos] Provider-free qualification with the original React Native, UIKit and Factory paths.
import XCTest

@MainActor
final class ChatRecoveryUITests: XCTestCase {
    private func button(_ app: XCUIApplication, _ labels: [String]) -> XCUIElement {
        app.buttons.matching(NSPredicate(format: "label IN %@", labels)).firstMatch
    }

    private func text(_ app: XCUIApplication, _ value: String) -> XCUIElement {
        app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", value)).firstMatch
    }

    private func screenshot(_ app: XCUIApplication, _ name: String) {
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    private func editor(_ app: XCUIApplication) -> XCUIElement {
        app.webViews.textViews.firstMatch
    }

    private func submit(_ app: XCUIApplication, _ value: String) throws {
        let input = editor(app), send = button(app, ["Send message", "发送消息", "发送"])
        XCTAssertTrue(input.waitForExistence(timeout: 35), app.debugDescription)
        input.tap()
        input.typeText(value)
        XCTAssertTrue(send.waitForExistence(timeout: 10), app.debugDescription)
        XCTAssertTrue(send.isEnabled, app.debugDescription)
        send.tap()
        XCTAssertTrue(text(app, value).waitForExistence(timeout: 20), app.debugDescription)
        XCTAssertTrue(button(app, ["Stop generating", "停止生成", "停止"]).waitForExistence(timeout: 20), app.debugDescription)
        let dismiss = button(app, ["Hide keyboard", "收起键盘", "隐藏键盘"])
        if dismiss.exists && dismiss.isHittable { dismiss.tap() }
    }

    func testHomeNavigationStopAndColdReopen() throws {
        continueAfterFailure = false
        let app = XCUIApplication(bundleIdentifier: "com.inkmemory.mobile.uitests")
        app.launch()
        try submit(app, "Sunrise hike")
        XCTAssertTrue(text(app, "SUNRISE").waitForExistence(timeout: 12))
        screenshot(app, "01-running")
        XCUIDevice.shared.press(.home)
        let background = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            [.runningBackground, .runningBackgroundSuspended].contains(app.state)
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [background], timeout: 10), .completed)
        print("IOS_RECOVERY_HOME processState=\(app.state.rawValue)")
        app.activate()
        XCTAssertTrue(text(app, "Sunrise hike").waitForExistence(timeout: 20))
        XCTAssertTrue(button(app, ["Stop generating", "停止生成", "停止"]).waitForExistence(timeout: 12))
        XCTAssertTrue(app.staticTexts["SUNRISE"].waitForExistence(timeout: 8))
        XCTAssertFalse(text(app, "SUNRISESUNRISE").exists)
        screenshot(app, "02-return-running")
        XCTAssertTrue(text(app, "SUNRISE HIKE").waitForExistence(timeout: 45))
        XCTAssertTrue(text(app, "任务已完成").waitForExistence(timeout: 15))
        screenshot(app, "03-confirmed-saved")

        try submit(app, "Rainy afternoon")
        let more = app.descendants(matching: .any)["main-tab-more"].firstMatch
        XCTAssertTrue(more.waitForExistence(timeout: 10), app.debugDescription)
        more.tap()
        let chat = app.descendants(matching: .any)["main-tab-chat"].firstMatch
        XCTAssertTrue(chat.waitForExistence(timeout: 10), app.debugDescription)
        chat.tap()
        let stop = button(app, ["Stop generating", "停止生成", "停止"])
        XCTAssertTrue(stop.waitForExistence(timeout: 12), app.debugDescription)
        stop.tap()
        XCTAssertTrue(text(app, "任务已中断").waitForExistence(timeout: 15), app.debugDescription)
        screenshot(app, "04-explicit-stop")

        try submit(app, "Mountain trail")
        XCTAssertTrue(app.staticTexts["MOUNTAIN"].waitForExistence(timeout: 12))
        let input = editor(app)
        input.tap(); input.typeText("Evening walk")
        if ProcessInfo.processInfo.environment["INK_UI_EXTERNAL_TERMINATION"] == "1" {
            screenshot(app, "before-external-termination")
            print("IOS_RECOVERY_READY_FOR_EXTERNAL_TERMINATION")
            XCTAssertTrue(app.wait(for: .notRunning, timeout: 25))
        } else {
            app.terminate()
        }
        XCTAssertEqual(app.state, .notRunning)
        app.launch()
        XCTAssertTrue(text(app, "Mountain trail").waitForExistence(timeout: 35), app.debugDescription)
        XCTAssertTrue(text(app, "Sunrise hike").exists)
        XCTAssertTrue(text(app, "任务已中断").waitForExistence(timeout: 15), app.debugDescription)
        XCTAssertFalse(text(app, "结果待核实").exists)
        XCTAssertFalse(button(app, ["重试读取"]).exists)
        XCTAssertFalse(button(app, ["Stop generating", "停止生成", "停止"]).exists)
        let draft = XCTNSPredicateExpectation(predicate: NSPredicate(format: "value CONTAINS %@", "Evening walk"),
                                               object: editor(app))
        XCTAssertEqual(XCTWaiter.wait(for: [draft], timeout: 12), .completed, app.debugDescription)
        print("IOS_RECOVERY_COLD explicitTermination=true sameConversation=true draft=true outcome=interrupted")
        let send = button(app, ["Send message", "发送消息", "发送"])
        XCTAssertTrue(send.waitForExistence(timeout: 12) && send.isEnabled, app.debugDescription)
        screenshot(app, "05-cold-reopen")
        send.tap()
        XCTAssertTrue(text(app, "Evening walk").waitForExistence(timeout: 12), app.debugDescription)
        XCTAssertTrue(text(app, "EVENING WALK").waitForExistence(timeout: 25), app.debugDescription)
        XCTAssertTrue(text(app, "任务已完成").waitForExistence(timeout: 15), app.debugDescription)
        XCTAssertFalse(text(app, "任务已中断").exists)
        XCTAssertFalse(text(app, "结果待核实").exists)
        screenshot(app, "06-follow-up")
        app.terminate()
        XCTAssertEqual(app.state, .notRunning)
        app.launch()
        XCTAssertTrue(text(app, "EVENING WALK").waitForExistence(timeout: 35), app.debugDescription)
        XCTAssertTrue(text(app, "Mountain trail").exists)
        XCTAssertEqual(app.staticTexts.matching(NSPredicate(format: "label == %@", "Evening walk")).count, 1)
        XCTAssertFalse(text(app, "结果待核实").exists)
        XCTAssertFalse(button(app, ["重试读取"]).exists)
        XCTAssertFalse(button(app, ["Stop generating", "停止生成", "停止"]).exists)
        print("IOS_RECOVERY_FOLLOWUP completed=true reopened=true noRetry=true")
        screenshot(app, "07-reopened-follow-up")
    }
}
