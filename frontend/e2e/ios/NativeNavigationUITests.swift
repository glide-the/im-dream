// [Sync] 2026-12-20: Cover attachment choices over an active draft and all work categories above the same tab bar.
// [Input] Explicitly installed .uitests Simulator copy with the isolated Chat recovery providers.
// [Output] Single-tap, accessible geometry and edge navigation receipts at the device's current type size.
// [Pos] Read-only native UI journeys using the ordinary app root. No account or configuration writes.
// [Sync] 2026-12-20: Compare exposed and screen-saver-covered taps and restore the source through Settings.
import XCTest

#if targetEnvironment(simulator)
@MainActor
final class NativeNavigationUITests: XCTestCase {
    private func startOnChat() throws -> XCUIApplication {
        continueAfterFailure = false
        let identifier = try XCTUnwrap(ProcessInfo.processInfo.environment["INK_IOS_UI_TARGET_BUNDLE_ID"])
        XCTAssertTrue(identifier.hasSuffix(".uitests"), "Only the isolated Simulator copy may be opened")
        let app = XCUIApplication(bundleIdentifier: identifier)
        app.launch()
        let chat = tab(app, "chat")
        XCTAssertTrue(chat.waitForExistence(timeout: 45) && chat.isHittable && chat.isSelected)
        XCTAssertTrue(app.webViews.textViews.firstMatch.waitForExistence(timeout: 15))
        XCTAssertFalse(app.buttons["idle-screen-saver-close"].exists)
        capture(app, "01-chat")
        return app
    }

    private func tab(_ app: XCUIApplication, _ name: String) -> XCUIElement {
        app.descendants(matching: .any)["main-tab-\(name)"].firstMatch
    }

    private func capture(_ app: XCUIApplication, _ name: String) {
        let screenshot = XCTAttachment(screenshot: app.screenshot())
        screenshot.name = name
        screenshot.lifetime = .keepAlways
        add(screenshot)
    }

    private func checkControl(_ control: XCUIElement, in app: XCUIApplication, scrollable: Bool = false) {
        let rect = control.frame
        print("TARGET", control.identifier, control.label, rect)
        XCTAssertTrue(control.isHittable && control.isEnabled)
        XCTAssertFalse(control.label.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
        // Collect every geometry violation on this route. Missing or disabled actions still stop the journey.
        continueAfterFailure = true
        defer { continueAfterFailure = false }
        XCTAssertGreaterThanOrEqual(rect.width, 44)
        XCTAssertGreaterThanOrEqual(rect.height, 44)
        XCTAssertGreaterThanOrEqual(rect.minX, app.frame.minX)
        XCTAssertLessThanOrEqual(rect.maxX, app.frame.maxX, "Outside the screen: \(control.label) \(rect)")
        if !scrollable { XCTAssertTrue(app.frame.contains(rect), "Outside the screen: \(control.label) \(rect)") }
    }

    private func checkTabs(_ app: XCUIApplication, selected: String) {
        var right = app.frame.minX
        let labels = tab(app, "decks").label == "卡片结构" ? ["对话", "卡片结构", "更多"] : ["Chat", "Kastention", "More"]
        for (name, label) in zip(["chat", "decks", "more"], labels) {
            let item = tab(app, name)
            checkControl(item, in: app)
            XCTAssertEqual(item.label, label)
            XCTAssertEqual(item.isSelected, name == selected)
            XCTAssertGreaterThanOrEqual(item.frame.minX, right)
            right = item.frame.maxX
        }
    }

    private func checkHeading(_ heading: XCUIElement, nextTo back: XCUIElement, in app: XCUIApplication) {
        XCTAssertTrue(heading.waitForExistence(timeout: 5))
        let rect = heading.frame
        print("PAGE_TITLE", heading.label, rect)
        continueAfterFailure = true
        defer { continueAfterFailure = false }
        XCTAssertTrue(app.frame.contains(rect), "Heading outside viewport: \(rect)")
        XCTAssertFalse(rect.intersects(back.frame))
    }

    private func openDeckOnce(_ app: XCUIApplication) {
        let deck = tab(app, "decks")
        XCTAssertTrue(deck.isHittable && !deck.isSelected)
        XCTAssertFalse(app.buttons["idle-screen-saver-close"].exists)
        deck.tap()
        let title = app.descendants(matching: .any)["native-deck-title"].firstMatch
        XCTAssertTrue(title.waitForExistence(timeout: 10))
        let search = app.descendants(matching: .any)["native-deck-search"].firstMatch
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        XCTAssertFalse(app.webViews.textViews.firstMatch.exists)
        let zh = title.label == "卡片结构"
        let refresh = app.buttons[zh ? "刷新" : "Refresh"]
        let create = app.buttons[zh ? "创建" : "Create"]
        let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            refresh.exists && refresh.isEnabled && create.exists && create.isEnabled
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 10), .completed)
        capture(app, "02-deck")
        checkTabs(app, selected: "decks")
        XCTAssertEqual(title.label, deck.label)
        XCTAssertTrue(["Kastention", "卡片结构"].contains(title.label))
        print("HEADING", title.frame, "SEARCH", search.frame)
        XCTAssertTrue(app.frame.contains(title.frame))
        XCTAssertLessThanOrEqual(title.frame.maxY, search.frame.minY)
        for action in [refresh, create] {
            checkControl(action, in: app)
            XCTAssertFalse(title.frame.intersects(action.frame))
            XCTAssertLessThanOrEqual(action.frame.maxY, search.frame.minY)
        }
        XCTAssertFalse(refresh.frame.intersects(create.frame))
        reveal(search, in: app)
        checkControl(search, in: app)
        XCTAssertLessThanOrEqual(search.frame.maxY, deck.frame.minY)
    }

    func testCoveredTapOnlyDismissesThenSingleTapOpensDeck() throws {
        let app = try startOnChat()
        let midpoint = tab(app, "decks").frame
        let saver = app.buttons["idle-screen-saver-close"]
        XCTAssertTrue(saver.waitForExistence(timeout: 35))
        capture(app, "idle-before")
        let origin = app.coordinate(withNormalizedOffset: .zero)
        origin.withOffset(CGVector(dx: midpoint.midX, dy: midpoint.midY)).tap()
        XCTAssertTrue(saver.waitForNonExistence(timeout: 5))
        XCTAssertTrue(tab(app, "chat").isSelected)
        XCTAssertFalse(tab(app, "decks").isSelected)
        capture(app, "idle-after")
        openDeckOnce(app)
    }

    func testComposerControlsAndUnsentDraftStayAboveTabs() throws {
        let app = try startOnChat()
        let zh = tab(app, "chat").label == "对话"
        let addFile = app.buttons[zh ? "添加附件" : "Add attachment"]
        let agent = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", zh ? "Agent与工具：" : "Agent and tools:")).firstMatch
        let model = app.buttons["model-selector-button"]
        let send = app.buttons[zh ? "发送消息" : "Send message"]
        let editor = app.webViews.textViews.firstMatch
        let keyboard = app.keyboards.firstMatch
        func controls(_ name: String) {
            capture(app, name)
            let limit = tab(app, "chat").frame.minY
            print("COMPOSER", name, "editor", editor.frame, "tabs at", limit)
            XCTAssertGreaterThanOrEqual(editor.frame.height, 44)
            var right = app.frame.minX
            for control in [addFile, agent, model, send] {
                XCTAssertTrue(control.waitForExistence(timeout: 3))
                let rect = control.frame
                print("ACTION", control.label, rect)
                continueAfterFailure = true
                XCTAssertGreaterThanOrEqual(rect.minX, right)
                XCTAssertGreaterThanOrEqual(rect.width, 44)
                XCTAssertGreaterThanOrEqual(rect.height, 44)
                XCTAssertLessThanOrEqual(rect.maxX, app.frame.maxX)
                XCTAssertLessThanOrEqual(rect.maxY, limit)
                XCTAssertLessThanOrEqual(editor.frame.maxY, rect.minY)
                if keyboard.exists { XCTAssertLessThanOrEqual(rect.maxY, keyboard.frame.minY) }
                if control.isEnabled { XCTAssertTrue(control.isHittable) }
                continueAfterFailure = false
                right = rect.maxX
            }
        }
        XCTAssertTrue(send.waitForExistence(timeout: 5))
        XCTAssertFalse(send.isEnabled)
        controls("empty-composer")
        addFile.tap()
        let upload = app.buttons[zh ? "上传文件" : "Upload files"]
        XCTAssertTrue(upload.waitForExistence(timeout: 5) && upload.isHittable)
        capture(app, "attachment-options")
        addFile.tap()
        XCTAssertTrue(upload.waitForNonExistence(timeout: 5))
        editor.tap()
        XCTAssertTrue(keyboard.waitForExistence(timeout: 5))
        let draft = "Still here"
        editor.typeText(draft)
        let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in send.isEnabled }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [ready], timeout: 8), .completed)
        controls("editing-composer")
        checkTabs(app, selected: "chat")
        addFile.tap()
        XCTAssertTrue(upload.waitForExistence(timeout: 5))
        XCTAssertTrue(keyboard.waitForNonExistence(timeout: 5))
        capture(app, "editing-attachments")
        XCTAssertTrue(upload.isHittable)
        controls("editing-with-options")
        editor.tap()
        XCTAssertTrue(keyboard.waitForExistence(timeout: 5))
        XCTAssertTrue(upload.waitForNonExistence(timeout: 5))
        XCTAssertTrue((editor.value as? String)?.contains(draft) == true)
        let paragraph = String(repeating: " one two three", count: 16) + " endmark"
        editor.typeText(paragraph)
        let longDraft = try XCTUnwrap(editor.value as? String)
        XCTAssertTrue(longDraft.contains("endmark"))
        XCTAssertGreaterThanOrEqual(longDraft.count, paragraph.count + draft.count)
        controls("long-draft")
        tab(app, "more").tap()
        XCTAssertTrue(keyboard.waitForNonExistence(timeout: 5))
        XCTAssertTrue(tab(app, "more").isSelected)
        tab(app, "chat").tap()
        XCTAssertTrue(editor.waitForExistence(timeout: 5))
        XCTAssertTrue((editor.value as? String)?.contains(draft) == true)
        XCTAssertEqual(editor.value as? String, longDraft)
        XCTAssertFalse(keyboard.exists)
        controls("returned-composer")
    }

    private func reveal(_ item: XCUIElement, in app: XCUIApplication) {
        XCTAssertTrue(item.waitForExistence(timeout: 5))
        // The keyboard's suggestion strip exposes a separate scroll view above the app.
        let scroll = app.scrollViews.containing(NSPredicate(format: "label == %@", item.label)).firstMatch
        XCTAssertTrue(scroll.waitForExistence(timeout: 3))
        let viewport = scroll.frame
        var reachedTop = false
        // Dynamic Type can add many viewports of text between two entries.
        let distance = max(viewport.minY - item.frame.minY, item.frame.maxY - viewport.maxY)
        let attempts = max(8, Int(ceil(distance / max(1, viewport.height * 0.5))) + 2)
        for attempt in 0...attempts {
            let rect = item.frame
            let tall = rect.height > viewport.height
            if viewport.minY <= rect.minY && rect.minY < viewport.maxY { reachedTop = true }
            let visible = tall ? reachedTop && rect.maxY <= viewport.maxY : viewport.contains(rect)
            if visible && item.isHittable { return }
            if attempt == attempts { break }
            print("REVEAL", item.label, rect, viewport)
            let goUp = rect.minY < viewport.minY && !(tall && reachedTop)
            let delta = goUp ? viewport.minY - rect.minY : rect.maxY - viewport.maxY
            let travel = min(viewport.height * 0.55, max(35, delta + 12))
            // Avoid selecting text when scrolling a search result above the soft keyboard.
            let x: CGFloat = app.keyboards.firstMatch.exists ? 0.04 : 0.5
            let start = scroll.coordinate(withNormalizedOffset: CGVector(dx: x, dy: goUp ? 0.2 : 0.8))
            start.press(forDuration: 0.08, thenDragTo: start.withOffset(CGVector(dx: 0, dy: goUp ? travel : -travel)),
                        withVelocity: .slow, thenHoldForDuration: 0.2)
        }
        XCTFail("Unable to reveal \(item.label) within the active scroll view")
    }

    private func edgeBack(_ app: XCUIApplication) {
        let start = app.coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0.51))
            .withOffset(CGVector(dx: 8, dy: 0))
        start.press(forDuration: 0.1, thenDragTo: start.withOffset(CGVector(dx: 165, dy: 0)),
                    withVelocity: .slow, thenHoldForDuration: 0.2)
    }

    func testWorkTabsLeaveRoomForContent() throws {
        let app = try startOnChat()
        let zh = tab(app, "decks").label == "卡片结构"
        tab(app, "more").tap()
        let settings = app.buttons[zh ? "设置" : "Settings"]
        reveal(settings, in: app)
        settings.tap()
        let work = app.buttons[zh ? "工作台" : "Work"]
        reveal(work, in: app)
        checkControl(work, in: app)
        work.tap()
        let body = app.otherElements["native-deck-management"].scrollViews.firstMatch
        XCTAssertTrue(body.waitForExistence(timeout: 5))
        capture(app, "work-management")
        func checkBody() {
            let rect = body.frame
            print("WORK BODY", rect)
            XCTAssertGreaterThanOrEqual(rect.height, 44)
            XCTAssertLessThanOrEqual(rect.maxY, tab(app, "more").frame.minY)
            XCTAssertTrue(body.isHittable)
        }
        checkBody()
        let deck = zh ? "卡片结构" : "Kastention"
        for name in [zh ? "资源链接" : "Resource links", zh ? "插件" : "Plugins", deck] {
            let button = app.otherElements.matching(NSPredicate(format: "label == %@ AND identifier != %@", name, "main-tab-decks")).firstMatch
            XCTAssertTrue(button.waitForExistence(timeout: 5))
            reveal(button, in: app)
            checkControl(button, in: app)
            button.tap()
            XCTAssertTrue(button.isSelected)
            capture(app, "work-" + name)
        }
        checkBody()
        edgeBack(app)
        XCTAssertTrue(work.waitForExistence(timeout: 5))
        edgeBack(app)
        XCTAssertTrue(settings.waitForExistence(timeout: 5))
        checkTabs(app, selected: "more")
    }

    func testDeckMoreSearchAboutAndEdgeReturn() throws {
        let app = try startOnChat()
        openDeckOnce(app)
        let zh = tab(app, "decks").label == "卡片结构"
        tab(app, "more").tap()
        let items = zh ? ["写作", "时间线", "回顾", "主题", "设置"] :
                         ["Writing", "Timeline", "Reflections", "Theme", "Settings"]
        XCTAssertTrue(app.buttons[items[0]].waitForExistence(timeout: 5))
        capture(app, "03-more")
        checkTabs(app, selected: "more")
        for label in items {
            let entry = app.buttons[label]
            reveal(entry, in: app)
            checkControl(entry, in: app, scrollable: true)
        }
        let settings = app.buttons[zh ? "设置" : "Settings"]
        capture(app, "04-more-settings")
        settings.tap()
        let search = app.textFields[zh ? "搜索设置" : "Search settings"]
        XCTAssertTrue(search.waitForExistence(timeout: 5) && search.isHittable)
        checkControl(search, in: app)
        let settingsBack = app.buttons[zh ? "← 更多" : "← More"]
        checkControl(settingsBack, in: app)
        capture(app, "settings-menu")
        checkHeading(app.otherElements[zh ? "设置" : "Settings"], nextTo: settingsBack, in: app)
        search.tap()
        search.typeText("about")
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 3))
        let about = app.buttons[zh ? "关于" : "About"]
        let query = try XCTUnwrap(search.value as? String)
        XCTAssertEqual(query.lowercased(), "about")
        capture(app, "search-before-scroll")
        reveal(about, in: app)
        XCTAssertTrue(app.keyboards.firstMatch.exists)
        XCTAssertEqual(search.value as? String, query)
        XCTAssertLessThanOrEqual(about.frame.maxY, app.keyboards.firstMatch.frame.minY)
        checkControl(about, in: app)
        capture(app, "05-search")
        about.tap()
        // The movable diagnostics overlay uses the same label in a separate native window.
        let diagnostics = app.scrollViews.buttons["开发者控制页"]
        XCTAssertTrue(diagnostics.waitForExistence(timeout: 5))
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        XCTAssertFalse(search.exists)
        let aboutBack = app.buttons[zh ? "返回" : "Back"]
        checkControl(aboutBack, in: app)
        capture(app, "06-about")
        checkHeading(app.otherElements[zh ? "关于" : "About"], nextTo: aboutBack, in: app)
        reveal(diagnostics, in: app)
        checkControl(diagnostics, in: app)
        diagnostics.tap()
        let startup = app.staticTexts["启动状态"]
        XCTAssertTrue(startup.waitForExistence(timeout: 5))
        capture(app, "07-diagnostics")
        edgeBack(app)
        XCTAssertTrue(diagnostics.waitForExistence(timeout: 5))
        XCTAssertFalse(startup.exists || search.exists)
        edgeBack(app)
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        XCTAssertEqual(search.value as? String, query)
        XCTAssertFalse(diagnostics.exists)
        capture(app, "08-restored-search")
        edgeBack(app)
        XCTAssertTrue(settings.waitForExistence(timeout: 5))
        XCTAssertFalse(search.exists)
        XCTAssertTrue(tab(app, "more").isSelected)
        edgeBack(app)
        XCTAssertTrue(app.descendants(matching: .any)["native-deck-title"].firstMatch.waitForExistence(timeout: 5))
        checkTabs(app, selected: "decks")
        capture(app, "09-source-deck")
        tab(app, "chat").tap()
        checkTabs(app, selected: "chat")
        XCTAssertTrue(app.webViews.textViews.firstMatch.waitForExistence(timeout: 10))
        capture(app, "10-returned-chat")
    }
}
#endif
