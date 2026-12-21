// [Sync] 2026-12-20: Separate an unconfirmed side launch from two replies, then verify the original draft and controls.
// [Sync] 2026-12-20: Move a queued message into a side chat and recover the two editors independently.
// [Sync] 2026-12-20: Measure the existing Thread after a tab return without assuming an accessory Done key.
// [Sync] 2026-12-20: Check the floating hit area against the composer, user drag across tabs and same-Thread share restoration.
// [Sync] 2026-12-20: Tap the previous overlap on the share close control and verify floating button restoration.
// [Sync] 2026-12-20: Check continuous reading coverage for individual About rows taller than the viewport.
// [Sync] 2026-12-20: Open a local Chat image preview and return through its choices to the unchanged draft.
// [Sync] 2026-12-20: Traverse long accessibility-size timelines before verifying each heading and link.
// [Sync] 2026-12-20: Check diagnostics reading bounds, floating button visibility and edge return after rotation.
// [Sync] 2026-12-20: Check the opening wordmark stays intact, and both texts clear the default diagnostics control.
// [Sync] 2026-12-20: Exercise the About reading order, resource recovery, and modal back gestures over a draft.
// [Sync] 2026-12-20: Cover attachment choices over an active draft and all work categories above the same tab bar.
// [Input] Explicitly installed .uitests Simulator copy with the isolated Chat recovery providers.
// [Output] Single-tap, accessible geometry and edge navigation receipts at the device's current type size.
// [Pos] Isolated simulator journeys through the ordinary app root. Only the controlled Chat fixture receives messages.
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

    private func checkChatOverlay(_ app: XCUIApplication, editor: XCUIElement, at step: String) {
        let floating = app.buttons["ink-runtime-diagnostics-button"]
        XCTAssertTrue(floating.waitForExistence(timeout: 5))
        XCTAssertTrue(editor.waitForExistence(timeout: 5))
        checkControl(floating, in: app)
        let hit = floating.frame
        let content = editor.frame
        print("CHAT OVERLAY", step, "hit area", hit, "editor", content)
        XCTAssertFalse(content.isEmpty)
        XCTAssertTrue(hit.intersection(content).isEmpty, "\(step) floating control \(hit) covers editor \(content)")
        let keyboard = app.keyboards.firstMatch
        if keyboard.exists { XCTAssertLessThanOrEqual(hit.maxY, keyboard.frame.minY) }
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
        let floating = app.buttons["ink-runtime-diagnostics-button"]
        let upload = app.buttons[zh ? "上传文件" : "Upload files"]
        let sketch = app.buttons[zh ? "绘制草图" : "Draw a sketch"]
        func controls(_ name: String, options: Bool = false) {
            capture(app, name)
            checkChatOverlay(app, editor: editor, at: name)
            let hit = floating.frame
            let limit = tab(app, "chat").frame.minY
            print("COMPOSER", name, "editor", editor.frame, "tabs at", limit)
            XCTAssertGreaterThanOrEqual(editor.frame.height, 44)
            var right = app.frame.minX
            for control in [addFile, agent, model, send] {
                XCTAssertTrue(control.waitForExistence(timeout: 3))
                let rect = control.frame
                print("ACTION", control.label, rect)
                continueAfterFailure = true
                XCTAssertTrue(hit.intersection(rect).isEmpty, "\(name) floating control \(hit) covers \(control.label) \(rect)")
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
            if options {
                for option in [upload, sketch] {
                    XCTAssertTrue(option.waitForExistence(timeout: 5) && option.isHittable)
                    XCTAssertTrue(hit.intersection(option.frame).isEmpty, "\(name) floating control covers \(option.label)")
                }
            }
        }
        XCTAssertTrue(send.waitForExistence(timeout: 5))
        XCTAssertFalse(send.isEnabled)
        controls("empty-composer")
        addFile.tap()
        XCTAssertTrue(upload.waitForExistence(timeout: 5) && upload.isHittable)
        controls("attachment-options", options: true)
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
        controls("editing-with-options", options: true)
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
        XCTAssertTrue(floating.waitForExistence(timeout: 5) && floating.isHittable)
        print("MORE OVERLAY before manual movement", floating.frame)
        capture(app, "long-draft-more")
        tab(app, "chat").tap()
        XCTAssertTrue(editor.waitForExistence(timeout: 5))
        XCTAssertTrue((editor.value as? String)?.contains(draft) == true)
        XCTAssertEqual(editor.value as? String, longDraft)
        XCTAssertFalse(keyboard.exists)
        controls("returned-composer")

        // Only move the isolated .uitests copy. An explicit drag back into the editor would override avoidance.
        XCTContext.runActivity(named: "Move diagnostics and retain the draft across tabs") { _ in
            let origin = app.coordinate(withNormalizedOffset: .zero)
            let initial = floating.frame
            let x = app.frame.minX + app.frame.width * (initial.midX > app.frame.midX ? 0.15 : 0.85)
            let y = min(initial.midY, editor.frame.minY - initial.height / 2 - 8)
            let start = floating.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
            let target = origin.withOffset(CGVector(dx: x - app.frame.minX, dy: y - app.frame.minY))
            start.press(forDuration: 0.1, thenDragTo: target, withVelocity: .slow, thenHoldForDuration: 0.2)
            let moved = floating.frame
            XCTAssertGreaterThan(abs(moved.midX - initial.midX), initial.width)
            XCTAssertLessThanOrEqual(moved.maxY, editor.frame.minY)
            controls("dragged-composer")
            tab(app, "more").tap()
            XCTAssertTrue(tab(app, "more").isSelected)
            XCTAssertTrue(floating.isHittable)
            XCTAssertEqual(floating.frame, moved)
            capture(app, "dragged-more")
            tab(app, "chat").tap()
            XCTAssertTrue(editor.waitForExistence(timeout: 5))
            XCTAssertEqual(editor.value as? String, longDraft)
            XCTAssertFalse(keyboard.exists)
            controls("dragged-returned-composer")
            XCTAssertEqual(floating.frame, moved)
        }
    }

    private func reveal(_ item: XCUIElement, in app: XCUIApplication, observe: ((CGRect) -> Void)? = nil) {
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
            observe?(rect)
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

    private func edgeBack(_ app: XCUIApplication, distance: CGFloat = 165) {
        let start = app.coordinate(withNormalizedOffset: CGVector(dx: 0, dy: 0.51))
            .withOffset(CGVector(dx: 8, dy: 0))
        start.press(forDuration: 0.1, thenDragTo: start.withOffset(CGVector(dx: distance, dy: 0)),
                    withVelocity: .slow, thenHoldForDuration: 0.2)
    }

    // Run on a fresh --side-chat copy. Only the two explicit sends should appear in its execution log.
    func testSideChatReturnsToTheOriginalDraft() throws {
        try exerciseSideChat(singleSlot: false)
    }

    // --side-chat-single keeps the original run active through the transfer.
    func testSideChatChecksUnconfirmedReplyWithoutResending() throws {
        try exerciseSideChat(singleSlot: true)
    }

    private func exerciseSideChat(singleSlot: Bool) throws {
        let app = try startOnChat()
        let zh = tab(app, "chat").label == "对话"
        let main = app.webViews.textViews.firstMatch
        let send = app.buttons[zh ? "发送消息" : "Send message"]
        let close = app.buttons[zh ? "关闭侧边聊天" : "Close side chat"]
        let floating = app.buttons["ink-runtime-diagnostics-button"]
        let parentReply = app.staticTexts["SUNRISE HIKE"]
        let childReply = app.staticTexts["SIDE NOTE"]
        let mainDraft = "Map"

        func reopen() {
            app.terminate()
            XCTAssertEqual(app.state, .notRunning)
            app.launch()
        }
        func checkSide(_ editor: XCUIElement, at step: String) {
            capture(app, step)
            checkChatOverlay(app, editor: editor, at: step)
            checkControl(close, in: app)
            XCTAssertTrue(close.frame.intersection(floating.frame).isEmpty, "Diagnostics covers side close")
            XCTAssertLessThan(close.frame.midX, app.frame.midX)
            let keyboard = app.keyboards.firstMatch
            let accessory = app.toolbars.firstMatch
            let keyboardTop = keyboard.exists ? keyboard.frame.minY : app.frame.maxY
            let limit = keyboard.exists && accessory.exists ? min(keyboardTop, accessory.frame.minY) : keyboardTop
            let tools = app.buttons.matching(NSPredicate(format: "label BEGINSWITH %@", zh ? "Agent与工具：" : "Agent and tools:")).firstMatch
            let attachment = app.buttons[zh ? "添加附件" : "Add attachment"]
            let model = app.buttons["model-selector-button"]
            XCTAssertTrue(send.waitForExistence(timeout: 12), app.debugDescription)
            XCTAssertEqual(app.buttons.matching(identifier: zh ? "添加附件" : "Add attachment").count, 1)
            XCTAssertEqual(app.buttons.matching(identifier: zh ? "发送消息" : "Send message").count, 1)
            for action in [attachment, tools, model] { checkControl(action, in: app) }
            if step == "side-resting" {
                XCTAssertTrue(send.exists && !send.isEnabled)
                XCTAssertGreaterThanOrEqual(send.frame.width, 44)
                XCTAssertGreaterThanOrEqual(send.frame.height, 44)
            } else {
                checkControl(send, in: app)
            }
            for action in [attachment, tools, model, send] {
                XCTAssertLessThanOrEqual(action.frame.maxY, limit, "Side action below keyboard at \(step)")
                XCTAssertTrue(action.frame.intersection(floating.frame).isEmpty)
            }
            print("SIDE TOOLBAR", step, "bottom", send.frame.maxY, "available", limit)
        }
        func checkParent(_ step: String) {
            XCTAssertTrue(parentReply.waitForExistence(timeout: 40), app.debugDescription)
            XCTAssertFalse(close.exists)
            XCTAssertFalse(childReply.exists)
            XCTAssertTrue(send.waitForExistence(timeout: 12), app.debugDescription)
            XCTAssertEqual(app.buttons.matching(identifier: zh ? "发送消息" : "Send message").count, 1)
            checkControl(send, in: app)
            XCTAssertTrue(tab(app, "chat").isSelected)
            XCTAssertTrue(main.waitForExistence(timeout: 10))
            let restored = XCTNSPredicateExpectation(predicate: NSPredicate(format: "value == %@", mainDraft), object: main)
            XCTAssertEqual(XCTWaiter.wait(for: [restored], timeout: 10), .completed, app.debugDescription)
            checkChatOverlay(app, editor: main, at: step)
            capture(app, step)
        }

        main.tap()
        main.typeText("Sunrise hike")
        XCTAssertTrue(send.waitForExistence(timeout: 10) && send.isEnabled)
        send.tap()
        XCTAssertTrue(app.staticTexts["SUNRISE"].waitForExistence(timeout: 12))
        // Act while the original reply is still streaming. Leave the third input unsent.
        main.tap()
        main.typeText("Side note")
        XCTAssertTrue(send.waitForExistence(timeout: 5) && send.isEnabled)
        send.tap()
        let more = app.buttons[zh ? "更多操作" : "More options"]
        XCTAssertTrue(more.waitForExistence(timeout: 8), app.debugDescription)
        main.tap()
        main.typeText(mainDraft)
        XCTAssertEqual(main.value as? String, mainDraft)
        capture(app, "queued-main-draft")
        more.tap()
        let convert = app.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@", zh ? "在侧边聊天中打开" : "Open in side chat")).firstMatch
        XCTAssertTrue(convert.waitForExistence(timeout: 5) && convert.isHittable, app.debugDescription)
        convert.tap()
        XCTAssertTrue(close.waitForExistence(timeout: 12), app.debugDescription)
        let pending = app.staticTexts[zh ? "首条回复状态待核对" : "First reply status is unconfirmed"]
        if singleSlot {
            XCTAssertTrue(pending.waitForExistence(timeout: 30), app.debugDescription)
            XCTAssertFalse(childReply.exists)
            let reload = app.buttons[zh ? "重新加载" : "Reload"]
            checkControl(reload, in: app)
            capture(app, "side-unconfirmed")
            reload.tap()
            XCTAssertTrue(pending.waitForExistence(timeout: 15), app.debugDescription)
            XCTAssertTrue(reload.waitForExistence(timeout: 15) && reload.isHittable)
            XCTAssertFalse(childReply.exists)
            capture(app, "side-after-reload")
            close.tap()
            XCTAssertTrue(close.waitForNonExistence(timeout: 8), app.debugDescription)
            checkParent("main-after-status-close")
            return
        }
        XCTAssertTrue(childReply.waitForExistence(timeout: 45), app.debugDescription)
        XCTAssertFalse(pending.exists)
        let side = try XCTUnwrap(app.webViews.textViews.allElementsBoundByIndex.first(where: { $0.isHittable }))
        checkSide(side, at: "side-resting")
        side.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5))
        let draft = String(repeating: "one two three ", count: 16) + "endmark"
        side.typeText(draft)
        XCTAssertEqual(side.value as? String, draft)
        checkSide(side, at: "side-keyboard-draft")

        reopen()
        XCTAssertTrue(close.waitForExistence(timeout: 40), app.debugDescription)
        XCTAssertTrue(childReply.waitForExistence(timeout: 15))
        let restored = app.webViews.textViews.matching(NSPredicate(format: "value == %@", draft)).firstMatch
        XCTAssertTrue(restored.waitForExistence(timeout: 15) && restored.isHittable, app.debugDescription)
        checkSide(restored, at: "side-cold-draft")
        edgeBack(app)
        XCTAssertTrue(close.waitForNonExistence(timeout: 8), app.debugDescription)
        checkParent("main-after-side-edge")
        reopen()
        checkParent("main-after-side-cold")
    }

    // The recovery fixture returns the input in uppercase. Stay on the local
    // preview and leave both external publication and the system share sheet closed.
    func testShareImagePreviewReturnsToTheUnsentDraft() throws {
        let app = try startOnChat()
        let zh = tab(app, "decks").label == "卡片结构"
        let floating = app.buttons["ink-runtime-diagnostics-button"]
        XCTAssertTrue(floating.waitForExistence(timeout: 5))
        let editor = app.webViews.textViews.firstMatch
        checkChatOverlay(app, editor: editor, at: "share-empty")
        editor.tap()
        editor.typeText("Sunrise hike")
        let send = app.buttons[zh ? "发送消息" : "Send message"]
        XCTAssertTrue(send.waitForExistence(timeout: 10) && send.isEnabled)
        send.tap()
        let reply = app.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", "SUNRISE HIKE")).firstMatch
        XCTAssertTrue(reply.waitForExistence(timeout: 45))
        // Sending can leave a keyboard with no accessory action. A real tab
        // round trip gives us the same conversation and a keyboard-free frame.
        tab(app, "more").tap()
        XCTAssertTrue(tab(app, "more").isSelected)
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        tab(app, "chat").tap()
        XCTAssertTrue(tab(app, "chat").isSelected)
        XCTAssertTrue(reply.waitForExistence(timeout: 5))
        XCTAssertFalse(app.keyboards.firstMatch.exists)
        checkChatOverlay(app, editor: editor, at: "share-thread")
        let restingFrame = floating.frame
        capture(app, "share-thread-resting")
        let draft = "Evening walk"
        editor.tap()
        editor.typeText(draft)
        let original = try XCTUnwrap(editor.value as? String)
        XCTAssertTrue(original.contains(draft))
        let more = app.buttons.matching(NSPredicate(format: "label == %@", zh ? "更多" : "More"))
            .allElementsBoundByIndex.filter { $0.frame.midY < app.frame.midY && $0.isHittable }
        XCTAssertEqual(more.count, 1)
        try XCTUnwrap(more.first).tap()
        let share = app.buttons[zh ? "分享" : "Share"]
        XCTAssertTrue(share.waitForExistence(timeout: 5))
        share.tap()
        let image = app.buttons[zh ? "导出图片" : "Export as image"]
        XCTAssertTrue(image.waitForExistence(timeout: 10))
        let close = app.buttons[zh ? "关闭" : "Close"]
        XCTAssertTrue(floating.waitForNonExistence(timeout: 5))
        checkControl(close, in: app)
        capture(app, "share-choices")
        image.tap()
        let download = app.buttons[zh ? "下载图片" : "Download image"]
        XCTAssertTrue(download.waitForExistence(timeout: 45))
        checkControl(download, in: app)
        checkControl(close, in: app)
        XCTAssertFalse(floating.exists)
        capture(app, "share-preview")
        edgeBack(app)
        XCTAssertTrue(image.waitForExistence(timeout: 5))
        XCTAssertFalse(download.exists)
        XCTAssertFalse(floating.exists)
        checkControl(close, in: app)
        let overlap = close.frame.intersection(restingFrame)
        print("SHARE CLOSE", close.frame, "RESTING OVERLAY", restingFrame, "INTERSECTION", overlap)
        if app.frame.width == 375 && app.frame.height == 667 {
            XCTAssertFalse(overlap.isEmpty, "The small-phone regression must exercise the former intersection")
        }
        if overlap.isEmpty {
            close.tap()
        } else {
            let point = CGVector(dx: overlap.midX - close.frame.minX, dy: overlap.midY - close.frame.minY)
            close.coordinate(withNormalizedOffset: .zero).withOffset(point).tap()
        }
        XCTAssertTrue(image.waitForNonExistence(timeout: 5))
        XCTAssertTrue(editor.waitForExistence(timeout: 5))
        XCTAssertEqual(editor.value as? String, original)
        // Dismissing the sheet can restore the WebView keyboard. Verify the
        // draft before and after expanding the small phone's message viewport.
        if app.keyboards.firstMatch.exists {
            capture(app, "share-restored-keyboard")
            checkChatOverlay(app, editor: editor, at: "share-restored-keyboard")
            let hide = app.buttons.matching(NSPredicate(format: "label IN %@",
                ["Done", "完成", "Hide keyboard", "收起键盘", "隐藏键盘"])).firstMatch
            XCTAssertTrue(hide.waitForExistence(timeout: 5) && hide.isHittable)
            hide.tap()
            XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        }
        capture(app, "share-retained-draft")
        XCTAssertTrue(floating.waitForExistence(timeout: 5))
        XCTAssertEqual(floating.frame, restingFrame)
        checkChatOverlay(app, editor: editor, at: "share-returned")
        XCTAssertTrue(reply.waitForExistence(timeout: 5))
        XCTAssertEqual(editor.value as? String, original)
    }

    func testSearchAndActivityReturnToDraftAfterRotation() throws {
        let app = try startOnChat()
        let zh = tab(app, "decks").label == "卡片结构"
        let editor = app.webViews.textViews.firstMatch
        let draft = "Evening walk"
        editor.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5))
        editor.typeText(draft)
        let original = try XCTUnwrap(editor.value as? String)
        XCTAssertTrue(original.contains(draft))
        let activity = app.buttons[zh ? "活动视图" : "Activity view"]
        checkControl(activity, in: app)
        activity.tap()
        let searchLabel = zh ? "搜索历史对话" : "Search chat history"
        let search = app.buttons[searchLabel]
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        checkControl(search, in: app)
        search.tap()
        let close = app.buttons[zh ? "关闭搜索" : "Close search"]
        XCTAssertTrue(close.waitForExistence(timeout: 5))
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5))
        checkControl(close, in: app)
        capture(app, "search-keyboard")
        edgeBack(app, distance: 30)
        XCTAssertTrue(close.isHittable && app.textFields[searchLabel].exists)
        edgeBack(app)
        XCTAssertTrue(close.waitForNonExistence(timeout: 5))
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        let dismiss = app.buttons[zh ? "关闭活动" : "Close activity"]
        XCTAssertTrue(dismiss.waitForExistence(timeout: 5))
        checkControl(dismiss, in: app)
        capture(app, "activity-after-search")
        edgeBack(app)
        XCTAssertTrue(dismiss.waitForNonExistence(timeout: 5))
        XCTAssertEqual(editor.value as? String, original)
        defer { XCUIDevice.shared.orientation = .portrait }
        for orientation in [UIDeviceOrientation.landscapeLeft, .portrait] {
            XCUIDevice.shared.orientation = orientation
            let landscape = orientation == .landscapeLeft
            let rotated = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
                (app.frame.width > app.frame.height) == landscape
            }, object: nil)
            XCTAssertEqual(XCTWaiter.wait(for: [rotated], timeout: 5), .completed)
            checkTabs(app, selected: "chat")
            checkControl(activity, in: app)
            let send = app.buttons[zh ? "发送消息" : "Send message"]
            checkControl(send, in: app)
            XCTAssertLessThanOrEqual(send.frame.maxY, tab(app, "chat").frame.minY)
            XCTAssertTrue(editor.isHittable)
            XCTAssertEqual(editor.value as? String, original)
            // XCUIApplication.screenshot() can crop a rotated scene to its original portrait bounds.
            let screen = XCUIScreen.main.screenshot()
            let size = screen.image.size
            let attachment = XCTAttachment(screenshot: screen)
            attachment.name = landscape ? "chat-landscape" : "chat-portrait"
            attachment.lifetime = .keepAlways
            add(attachment)
            print("ROTATED SCREEN", size, "APP", app.frame)
            XCTAssertEqual(size.width / size.height, app.frame.width / app.frame.height, accuracy: 0.005)
        }
    }

    private func enterSettings(_ app: XCUIApplication, zh: Bool) {
        tab(app, "more").tap()
        let settings = app.buttons[zh ? "设置" : "Settings"]
        reveal(settings, in: app)
        settings.tap()
    }

    private func checkAboutIntro(_ app: XCUIApplication) {
        let overlay = app.buttons["ink-runtime-diagnostics-button"]
        XCTAssertTrue(overlay.waitForExistence(timeout: 5))
        let scroll = app.scrollViews.containing(.button, identifier: "开发者控制页").firstMatch
        let opening = scroll.descendants(matching: .any)
        for label in ["Kastention", "A reflective writing companion that helps you capture thoughts and memories"] {
            let text = opening.matching(NSPredicate(format: "label == %@", label)).firstMatch
            XCTAssertTrue(text.waitForExistence(timeout: 5), label)
            let frame = text.frame
            XCTAssertFalse(frame.isEmpty, label)
            XCTAssertGreaterThanOrEqual(frame.minX, scroll.frame.minX)
            XCTAssertLessThanOrEqual(frame.maxX, overlay.frame.minX, "\(label) \(frame) overlaps \(overlay.frame)")
            if label == "Kastention" {
                // A single Georgia wordmark is over four times as wide as its line box.
                // A wrapped final letter reduced that ratio to about two on the SE.
                XCTAssertGreaterThan(frame.width, 3 * frame.height, "Wrapped wordmark: \(frame)")
            }
        }
    }

    func testAboutReadingOrderAndRepositoryTargets() throws {
        let app = try startOnChat()
        let zh = tab(app, "decks").label == "卡片结构"
        enterSettings(app, zh: zh)
        let search = app.textFields[zh ? "搜索设置" : "Search settings"]
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        search.typeText("about")
        let query = try XCTUnwrap(search.value as? String)
        let about = app.buttons[zh ? "关于" : "About"]
        reveal(about, in: app)
        about.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        let back = app.buttons[zh ? "返回" : "Back"]
        XCTAssertTrue(back.waitForExistence(timeout: 5))
        let header = back.frame
        let bottom = tab(app, "more").frame.minY
        let scroll = app.scrollViews.containing(.button, identifier: "开发者控制页").firstMatch
        XCTAssertTrue(scroll.waitForExistence(timeout: 5))
        let window = app.frame
        checkAboutIntro(app)
        let targets = ["im-dream", "dream-im-platform", "ink-claude-code-dream", "ink-claude-dream-agent-sdk-python"]
        let milestones = ["About the Project", "The Team", "glide-the", "Creator & Developer",
                          "Development Timeline", zh ? "Chat 输入栏与 MCP 工具选择" : "Chat input and MCP tools",
                          zh ? "日历与分析" : "Calendar & Analysis", "2025-10 · v1.3.0", "Links"]
        var previous: XCUIElement?
        for (index, name) in (milestones + targets).enumerated() {
            let item = scroll.descendants(matching: .any).matching(NSPredicate(format: "label == %@", name)).firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 5), name)
            if let previous { XCTAssertGreaterThanOrEqual(item.frame.minY, previous.frame.maxY, name) }
            // A large-type timeline can exceed 200 viewports. Travel quickly only
            // across long gaps, then read each milestone with the usual fine drag.
            let viewport = scroll.frame
            while item.frame.minY - viewport.maxY > viewport.height * 5 {
                let oldY = item.frame.minY
                scroll.swipeUp(velocity: XCUIGestureVelocity(rawValue: 7200))
                if item.frame.minY >= oldY { break }
            }
            // For an oversized row, both ends must be readable inside the
            // scroll view and consecutive visible segments must overlap.
            let height = item.frame.height
            var readThrough: CGFloat = 0
            reveal(item, in: app) { rect in
                guard height > viewport.height, rect.intersects(viewport) else { return }
                let visible = rect.intersection(viewport)
                XCTAssertEqual(rect.height, height)
                XCTAssertEqual(visible.width, rect.width)
                XCTAssertGreaterThanOrEqual(visible.minY, header.maxY)
                XCTAssertLessThanOrEqual(visible.maxY, bottom)
                let start = visible.minY - rect.minY
                if readThrough == 0 && start > 0 { return }
                XCTAssertLessThanOrEqual(start, readThrough, name)
                if start == 0 { self.capture(app, "about-start-\(index)-\(Int(visible.height))") }
                if start > 0 && visible.maxY < rect.maxY { self.capture(app, "about-middle-\(index)-\(Int(start))") }
                readThrough = max(readThrough, visible.maxY - rect.minY)
                print("ABOUT READ", name, start, readThrough, height)
            }
            XCTAssertEqual(back.frame, header)
            XCTAssertEqual(app.frame, window)
            XCTAssertLessThanOrEqual(item.frame.maxY, bottom)
            if height > viewport.height {
                XCTAssertEqual(readThrough, height, name)
                XCTAssertLessThanOrEqual(item.frame.maxY, viewport.maxY)
                capture(app, "about-end-\(index)")
            } else {
                XCTAssertGreaterThanOrEqual(item.frame.minY, header.maxY)
                XCTAssertTrue(viewport.contains(item.frame), name)
            }
            if targets.contains(name) {
                XCTAssertEqual(item.elementType, .link)
                checkControl(item, in: app)
            }
            if [0, 3, 5, 7].contains(index) || targets.contains(name) { capture(app, "about-item-\(index)") }
            previous = item
        }
        XCTAssertEqual(scroll.links.allElementsBoundByIndex.map(\.label), targets)
        XCTAssertEqual(scroll.staticTexts.matching(NSPredicate(format: "label == %@", "glide-the")).count, 1)
        edgeBack(app)
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        XCTAssertEqual(search.value as? String, query)
        checkTabs(app, selected: "more")
        capture(app, "about-back-to-search")
    }

    // Run at standard and maximum accessibility sizes on the isolated SE.
    // Only refresh the displayed snapshot. Never invoke the system pasteboard.
    func testDiagnosticsReadingAndActionsAfterRotation() throws {
        let app = try startOnChat()
        let zh = tab(app, "decks").label == "卡片结构"
        enterSettings(app, zh: zh)
        let search = app.textFields[zh ? "搜索设置" : "Search settings"]
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        search.typeText("about")
        let query = try XCTUnwrap(search.value as? String)
        let about = app.buttons[zh ? "关于" : "About"]
        reveal(about, in: app)
        about.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 5))
        let entry = app.scrollViews.buttons["开发者控制页"]
        reveal(entry, in: app)
        checkControl(entry, in: app)
        let floating = app.buttons["ink-runtime-diagnostics-button"]
        XCTAssertTrue(floating.waitForExistence(timeout: 5))
        let originalButton = floating.frame
        entry.tap()

        let status = app.staticTexts["启动状态"]
        XCTAssertTrue(status.waitForExistence(timeout: 5))
        capture(app, "diagnostics-opening")
        XCTAssertTrue(floating.waitForNonExistence(timeout: 5), "A second diagnostics entry obscures the open page")
        let body = app.scrollViews.containing(.staticText, identifier: "启动状态").firstMatch
        XCTAssertTrue(body.waitForExistence(timeout: 5))
        let back = app.buttons["返回"]
        let refresh = app.buttons["刷新"]
        let copy = app.buttons["复制诊断摘要"]
        // React Native announces a heading as either a header or a static text.
        // The native floating button in the other window has the same accessible name.
        func heading(_ title: String) -> XCUIElement {
            let text = app.staticTexts[title]
            return text.exists ? text : app.otherElements[title]
        }

        func read(_ item: XCUIElement) {
            XCTAssertTrue(item.waitForExistence(timeout: 5))
            let content = body.descendants(matching: .any)
                .matching(NSPredicate(format: "label == %@", item.label)).firstMatch
            let scrolls = content.exists
            if scrolls {
                // The live process charts can span dozens of large-type screens.
                // Fling in one direction, then use the ordinary fine-grained reveal.
                let up = item.frame.minY < body.frame.minY
                for _ in 0..<12 {
                    let viewport = body.frame
                    let distance = up ? viewport.minY - item.frame.minY : item.frame.maxY - viewport.maxY
                    if distance <= viewport.height { break }
                    if up { body.swipeDown(velocity: .fast) } else { body.swipeUp(velocity: .fast) }
                }
                reveal(item, in: app)
            }
            let rect = item.frame
            let viewport = scrolls ? body.frame.intersection(app.frame) : app.frame
            print("DIAGNOSTIC", item.label, rect, "VIEWPORT", viewport)
            XCTAssertFalse(rect.isEmpty)
            XCTAssertTrue(viewport.contains(rect), "Clipped \(item.label) \(rect) in \(viewport)")
            XCTAssertFalse(rect.intersects(back.frame), "Back button overlaps \(item.label)")
            XCTAssertLessThanOrEqual(rect.maxY, tab(app, "more").frame.minY)
            if item.elementType == .button { checkControl(item, in: app) }
        }

        defer { XCUIDevice.shared.orientation = .portrait }
        for (index, orientation) in [UIDeviceOrientation.portrait, .landscapeLeft, .portrait].enumerated() {
            XCUIDevice.shared.orientation = orientation
            let rotated = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
                (app.frame.width > app.frame.height) == (orientation == .landscapeLeft)
            }, object: nil)
            XCTAssertEqual(XCTWaiter.wait(for: [rotated], timeout: 5), .completed)
            XCTAssertFalse(floating.exists)
            checkControl(back, in: app)
            XCTAssertGreaterThan(body.frame.height, 0)
            let title = heading("开发者控制页")
            read(title)
            checkHeading(title, nextTo: back, in: app)
            let frame = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            frame.name = "diagnostics-title-\(index)"
            frame.lifetime = .keepAlways
            add(frame)
            read(status)
            read(app.staticTexts["本地服务已就绪"])
            if index == 2 { break }
            read(heading("错误日志"))
            read(app.staticTexts["本页读取时间"])
            read(refresh)
            refresh.tap()
            read(app.staticTexts["状态已刷新"])
            read(copy)
            XCTAssertFalse(copy.frame.intersects(refresh.frame))
            checkControl(back, in: app)
            let actions = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            actions.name = "diagnostics-actions-\(index)"
            actions.lifetime = .keepAlways
            add(actions)
        }

        edgeBack(app)
        XCTAssertTrue(entry.waitForExistence(timeout: 5))
        XCTAssertTrue(floating.waitForExistence(timeout: 5))
        XCTAssertEqual(floating.frame.midX, originalButton.midX, accuracy: 1)
        XCTAssertEqual(floating.frame.midY, originalButton.midY, accuracy: 1)
        XCTAssertFalse(status.exists || search.exists)
        edgeBack(app)
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        XCTAssertEqual(search.value as? String, query)
        XCTAssertFalse(entry.exists)
        checkTabs(app, selected: "more")
        capture(app, "diagnostics-restored-settings")
    }

    // Run with the read-only --work-resources fixture on a freshly launched Simulator host.
    func testResourceFailureRetrySourcesAndEdgeReturn() throws {
        let app = try startOnChat()
        let zh = tab(app, "decks").label == "卡片结构"
        enterSettings(app, zh: zh)
        let work = app.buttons[zh ? "工作台" : "Work"]
        reveal(work, in: app)
        work.tap()
        let resources = app.otherElements[zh ? "资源链接" : "Resource links"].firstMatch
        reveal(resources, in: app)
        resources.tap()
        let retry = app.buttons["重试"].firstMatch
        XCTAssertTrue(retry.waitForExistence(timeout: 8))
        reveal(retry, in: app)
        capture(app, "work-retry")
        let failure = app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "未能读取 Notion 连接状态")).firstMatch
        XCTAssertTrue(failure.exists)
        XCTAssertFalse(app.staticTexts["Not Found"].exists)
        checkControl(retry, in: app)
        retry.tap()
        XCTAssertTrue(retry.waitForNonExistence(timeout: 5))
        let notion = app.buttons["Notion"]
        let manage = app.buttons["管理已挂载来源"]
        for visit in 1...2 {
            XCTAssertTrue(resources.isSelected)
            reveal(notion, in: app)
            checkControl(notion, in: app, scrollable: true)
            capture(app, "work-success-\(visit)")
            notion.tap()
            XCTAssertTrue(app.buttons["← 资源"].waitForExistence(timeout: 5))
            reveal(manage, in: app)
            checkControl(manage, in: app)
            manage.tap()
            let back = app.buttons["← Notion"]
            XCTAssertTrue(back.waitForExistence(timeout: 5))
            let content = app.scrollViews.descendants(matching: .any)
            XCTAssertTrue(content["1 个来源"].firstMatch.waitForExistence(timeout: 5))
            let source = content["工作台资料库 · 跨栏目阅读与导航记录"].firstMatch
            reveal(source, in: app)
            XCTAssertTrue(app.frame.contains(source.frame))
            XCTAssertLessThanOrEqual(source.frame.maxY, tab(app, "more").frame.minY)
            capture(app, "work-source-\(visit)")
            edgeBack(app)
            XCTAssertTrue(manage.waitForExistence(timeout: 5))
            XCTAssertFalse(back.exists)
            edgeBack(app)
            XCTAssertTrue(notion.waitForExistence(timeout: 5))
            XCTAssertFalse(manage.exists || retry.exists)
        }
        let empty = app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH %@", "尚未配置 MCP 服务。")).firstMatch
        reveal(empty, in: app)
        XCTAssertTrue(empty.label.contains("连接工具"))
        XCTAssertFalse(empty.label.contains("数据库"))
        let connect = app.buttons["连接工具"]
        reveal(connect, in: app)
        checkControl(connect, in: app)
        capture(app, "work-mcp-ready")
        edgeBack(app)
        XCTAssertTrue(work.waitForExistence(timeout: 5))
        checkTabs(app, selected: "more")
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
        checkAboutIntro(app)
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
