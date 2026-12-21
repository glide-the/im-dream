// [Sync] 2026-12-19: Exercise page-local edge gestures through About and diagnostics without opening an external URL.
// [Sync] 2026-12-19: Scroll through the full About timeline to the first repository and preserve Safari handoff.
// [Input] Explicit simulator fixture bundle and the original React Native link controls.
// [Output] Before/after crash evidence, default Safari handoff and in-App failure recovery.
// [Pos] Provider-free native UI test; the fixture contains no real account or authorization session.
import XCTest

@MainActor
final class NotionLinksUITests: XCTestCase {
    func testAboutEdgeSwipeReturnsOnePageAtATime() throws {
        continueAfterFailure = false
        let target = try XCTUnwrap(ProcessInfo.processInfo.environment["INK_NOTION_LINK_TARGET"])
        let app = XCUIApplication(bundleIdentifier: target)
        app.launch()
        let source = app.buttons["打开验证页"]
        XCTAssertTrue(source.waitForExistence(timeout: 20))
        app.buttons["Test about"].tap()
        let content = app.scrollViews.firstMatch
        let diagnostics = content.buttons["开发者控制页"]
        XCTAssertTrue(diagnostics.waitForExistence(timeout: 10))
        XCTAssertFalse(source.exists)
        diagnostics.tap()
        let startup = app.staticTexts["启动状态"]
        XCTAssertTrue(startup.waitForExistence(timeout: 10))

        // Both destinations own a full-width scroll view below the fixture toolbar.
        func drag(fromX x: CGFloat, dx: CGFloat, dy: CGFloat = 0) {
            let left = content.coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0.55))
            let start = left.withOffset(CGVector(dx: x, dy: 0))
            start.press(forDuration: 0.1, thenDragTo: start.withOffset(CGVector(dx: dx, dy: dy)),
                        withVelocity: .slow, thenHoldForDuration: 0.2)
        }

        drag(fromX: 80, dx: 150)
        XCTAssertTrue(startup.exists, "A drag inside the page must keep diagnostics open")
        drag(fromX: 8, dx: 30)
        XCTAssertTrue(startup.exists, "A short edge drag must cancel")
        drag(fromX: 8, dx: 150)
        XCTAssertTrue(diagnostics.waitForExistence(timeout: 5), "The first swipe must return to About")
        XCTAssertFalse(startup.exists)
        XCTAssertFalse(source.exists)

        let before = diagnostics.frame.midY
        drag(fromX: 8, dx: 0, dy: -90)
        let scrolled = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            diagnostics.exists && diagnostics.frame.midY < before - 20
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [scrolled], timeout: 5), .completed,
                       "A vertical drag at the edge must scroll About")
        drag(fromX: 8, dx: 150)
        XCTAssertTrue(source.waitForExistence(timeout: 5), "The second swipe must return to the original Notion entry")
        XCTAssertFalse(diagnostics.exists)
    }

    func testNotionAuthorizationDefaultBrowserAndRecovery() throws {
        continueAfterFailure = false
        let target = try XCTUnwrap(ProcessInfo.processInfo.environment["INK_NOTION_LINK_TARGET"])
        let expectCrash = ProcessInfo.processInfo.environment["INK_NOTION_LINK_EXPECT_CRASH"] == "1"
        let app = XCUIApplication(bundleIdentifier: target)
        app.launch()
        let open = app.buttons["打开验证页"]
        XCTAssertTrue(open.waitForExistence(timeout: 20))
        open.tap()
        if expectCrash {
            XCTAssertTrue(app.wait(for: .notRunning, timeout: 15), "The original default callback must reproduce the reported fatal error")
            return
        }
        let browser = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        XCTAssertTrue(browser.wait(for: .runningForeground, timeout: 20), "The simulator default browser must receive the authorization link")
        app.activate()
        XCTAssertTrue(open.waitForExistence(timeout: 10))
        app.buttons["Test failure"].tap()
        app.buttons["打开验证页"].tap()
        XCTAssertTrue(app.staticTexts["链接暂时无法打开，请重试。"].waitForExistence(timeout: 10))
        XCTAssertEqual(app.state, .runningForeground)
        app.buttons["Test about"].tap()
        let about = app.scrollViews.firstMatch
        XCTAssertTrue(about.waitForExistence(timeout: 10))
        let repository = app.links["im-dream"]
        let deadline = Date().addingTimeInterval(60)
        while Date() < deadline && !(repository.exists && repository.isHittable) {
            about.swipeUp()
        }
        XCTAssertTrue(repository.exists && repository.isHittable, "The first project link must be reachable below the timeline")
        repository.tap()
        XCTAssertTrue(browser.wait(for: .runningForeground, timeout: 15))
        app.activate()
        XCTAssertEqual(app.state, .runningForeground)
    }
}
