// [Sync] 2026-12-21: cover fresh login stores, cancellation and the two local account cookies across a session change.
// [Input] Production account URL rules and real WK/ephemeral Foundation Cookie stores with an isolated URLProtocol.
// [Output] Exact callbacks, original authorize values, paused-observer races and Cookie handoff qualification.
// [Pos] Provider-free iOS account adapter contracts; no system consent, normal account, Admin, model or Notion access.
// [Sync] 2026-10-31: exercise App callback/local HTTP ownership and the retained login probe before platform adoption.
// [Sync] 2026-10-31: drive the real WK callback through the production account adapter and an App-owned HTTP redirect fixture.
// [Sync] 2026-11-08: qualify empty-authority system callbacks without changing registered redirects, PKCE or cookies.
// [Sync] 2026-11-08: qualify the empty fragment delimiter and reject fragment data while preserving query bytes.
// [Sync] 2026-11-02: preserve original OAuth values while carrying the explicit Google choice once.
// [Sync] 2026-11-27: exercise delayed native readers over a real chunked loopback connection after an authenticated return.
import XCTest
import WebKit
import Network
import UIKit
@testable import InkMemory

private final class AccountProbeProtocol: URLProtocol {
    static var received: ((URLRequest) -> Void)?
    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        Self.received?(request)
        let response = HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!
        let data = try! JSONSerialization.data(withJSONObject: ["user": ["id": "7"], "csrf_token": String(repeating: "s", count: 43)])
        client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
        client?.urlProtocol(self, didLoad: data); client?.urlProtocolDidFinishLoading(self)
    }
    override func stopLoading() {}
}

private final class AccountHTTPFixture {
    private let queue = DispatchQueue(label: "ink-account-http-fixture")
    private let listener: NWListener
    private var connections: [NWConnection] = []
    private var requests: [String] = []
    init() throws {
        let parameters = NWParameters.tcp
        parameters.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: .any)
        listener = try NWListener(using: parameters)
    }
    func start(_ ready: @escaping (URL) -> Void) {
        listener.stateUpdateHandler = { [weak self] state in
            guard case .ready = state, let port = self?.listener.port else { return }
            DispatchQueue.main.async { ready(URL(string: "http://127.0.0.1:\(port.rawValue)")!) }
        }
        listener.newConnectionHandler = { [weak self] connection in
            guard let self else { connection.cancel(); return }
            self.connections.append(connection); connection.start(queue: self.queue)
            self.read(connection, input: Data())
        }
        listener.start(queue: queue)
    }
    private func read(_ connection: NWConnection, input: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 65_536) { [weak self] data, _, ended, error in
            guard let self else { connection.cancel(); return }
            let accumulated = input + (data ?? Data())
            guard let text = String(data: accumulated, encoding: .utf8), text.contains("\r\n\r\n") else {
                if !ended && error == nil && accumulated.count < 65_536 { self.read(connection, input: accumulated) }
                else { connection.cancel() }
                return
            }
            let lines = text.components(separatedBy: "\r\n")
            let path = lines[0].components(separatedBy: " ").dropFirst().first ?? ""
            self.requests.append(path)
            if path == "/api/system-config" || path == "/large-response" {
                // Send a complete JSON value, then a second chunk of JSON whitespace.
                // Keeping the socket open makes completion depend on the HTTP terminator.
                let json = Data((path == "/large-response" ? Self.largeJSON : Self.configJSON).utf8)
                let headers = "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nTransfer-Encoding: chunked\r\nConnection: keep-alive\r\n\r\n"
                let first = Data((headers + String(json.count, radix: 16) + "\r\n").utf8) + json + Data("\r\n".utf8)
                connection.send(content: first, completion: .contentProcessed { error in
                    guard error == nil else { return }
                    self.queue.asyncAfter(deadline: .now() + .milliseconds(75)) {
                        connection.send(content: Data("1\r\n \r\n0\r\n\r\n".utf8), completion: .idempotent)
                    }
                })
                return
            }
            let cookie = lines.first(where: { $0.lowercased().hasPrefix("cookie:") }) ?? ""
            let body: Data, head: String
            if path.hasPrefix("/auth/callback?") {
                XCTAssertTrue(cookie.contains("ink-dream-login=fixture-original-transaction"))
                body = Data()
                head = "HTTP/1.1 303 See Other\r\nLocation: /auth/sign-in\r\nSet-Cookie: ink-dream-browser=fixture-bff-handle; Path=/; HttpOnly; SameSite=Lax\r\nSet-Cookie: ink-dream-login=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax\r\n"
            } else if path == "/auth/session" {
                XCTAssertTrue(cookie.contains("ink-dream-browser=fixture-bff-handle"))
                XCTAssertFalse(cookie.contains("fixture-original-transaction"))
                body = try! JSONSerialization.data(withJSONObject: ["user": ["id": "7"], "csrf_token": String(repeating: "s", count: 43)])
                head = "HTTP/1.1 200 OK\r\n"
            } else { body = Data(); head = "HTTP/1.1 404 Not Found\r\n" }
            let response = Data((head + "Content-Type: application/json\r\nContent-Length: \(body.count)\r\nConnection: close\r\n\r\n").utf8) + body
            connection.send(content: response, completion: .contentProcessed { _ in connection.cancel() })
        }
    }
    func paths() -> [String] { queue.sync { requests } }
    static let configJSON = "{\"status\":\"就绪\"}"
    static let largeJSON = "{\"value\":\"" + String(repeating: "字", count: 65_536) + "\"}"
    func stop() { queue.sync { listener.stateUpdateHandler = nil; listener.newConnectionHandler = nil; listener.cancel(); connections.forEach { $0.cancel() }; connections.removeAll() } }
}

private final class AccountNavigationFixture: NSObject, WKNavigationDelegate {
    let account: NativeAccountLogin
    let loaded: XCTestExpectation
    init(account: NativeAccountLogin, loaded: XCTestExpectation) { self.account = account; self.loaded = loaded }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { loaded.fulfill() }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(account.handles(action, page: webView.url) ? .cancel : .allow)
    }
}

final class NativeAccountLoginTests: XCTestCase {
    private let origin = URL(string: "http://localhost:5173")!
    private let callback = URL(string: "com.inkmemory.example.auth:/auth/callback")!
    private let state = String(repeating: "s", count: 43)

    func testSmallChunkedConfigFinishesBeforeDelayedNativeReader() throws {
        let server = try AccountHTTPFixture()
        defer { server.stop() }
        let listening = expectation(description: "loopback listening")
        var origin: URL!
        server.start { origin = $0; listening.fulfill() }
        wait(for: [listening], timeout: 5)

        let headers = expectation(description: "config headers")
        let network = expectation(description: "complete on the wire before JS asks for the body")
        let read = expectation(description: "exact bytes including last chunk and EOF")
        let response = NativeHTTPResponse(request: URLRequest(url: origin.appendingPathComponent("api/system-config")),
                                          cookies: false, configuration: .ephemeral, observe: { event, fields in
            if event == "network-complete" {
                XCTAssertEqual(fields["errorCode"], 0)
                network.fulfill()
            }
        }, resolve: { status in XCTAssertEqual(status, 200); headers.fulfill() },
           reject: { code, _, _ in XCTFail(code ?? "missing headers") })
        defer { response.cancel() }
        response.start()
        wait(for: [headers, network], timeout: 4, enforceOrder: true)
        response.read(resolve: { value in
            let part = value as? [String: Any]
            XCTAssertEqual(part?["text"] as? String, AccountHTTPFixture.configJSON + " ")
            XCTAssertEqual(part?["done"] as? Bool, true)
            read.fulfill()
        }, reject: { code, _, _ in XCTFail(code ?? "read failed"); read.fulfill() })
        wait(for: [read], timeout: 2)
        XCTAssertEqual(server.paths(), ["/api/system-config"])
    }

    func testDelayedReaderDrainsLargeChunkedResponseThroughEOF() throws {
        let server = try AccountHTTPFixture()
        defer { server.stop() }
        let listening = expectation(description: "loopback listening")
        var origin: URL!
        server.start { origin = $0; listening.fulfill() }
        wait(for: [listening], timeout: 5)

        let done = expectation(description: "large response drained")
        var text = ""
        var response: NativeHTTPResponse!
        func pull() {
            response.read(resolve: { value in
                let part = value as! [String: Any]
                text += part["text"] as? String ?? ""
                if part["done"] as? Bool == true { done.fulfill() }
                else { DispatchQueue.main.async { pull() } }
            }, reject: { code, _, _ in XCTFail(code ?? "read failed"); done.fulfill() })
        }
        response = NativeHTTPResponse(request: URLRequest(url: origin.appendingPathComponent("large-response")),
                                      cookies: false, configuration: .ephemeral, resolve: { status in
            XCTAssertEqual(status, 200)
            DispatchQueue.main.asyncAfter(deadline: .now() + .milliseconds(150)) { pull() }
        }, reject: { code, _, _ in XCTFail(code ?? "missing headers"); done.fulfill() })
        defer { response.cancel() }
        response.start()
        wait(for: [done], timeout: 5)
        XCTAssertTrue(text == AccountHTTPFixture.largeJSON + " ", "Decoded UTF-8 content and the final chunk must match.")
        XCTAssertEqual(server.paths(), ["/large-response"])
    }

    func testAccountCallbackMapsOnlyExactCurrentQueryToTheOriginalHTTPReceiver() throws {
        XCTAssertNotNil(NativeAccountCallback.configuration(callback.absoluteString))
        let raw = callback.absoluteString + "?code=fixture%2Bcode&state=" + state + "&iss=https%3A%2F%2Fadmin.example%2Fapi%2Fauth"
        let local = try XCTUnwrap(NativeAccountCallback.localRequest(URL(string: raw)!, callback: callback, origin: origin, state: state))
        XCTAssertEqual(local.absoluteString, origin.absoluteString + "/auth/callback?" + raw.components(separatedBy: "?")[1])
        XCTAssertNotNil(NativeAccountCallback.localRequest(URL(string: raw)!, callback: callback, origin: origin))
        XCTAssertNil(NativeAccountCallback.localRequest(URL(string: raw)!, callback: callback, origin: origin, state: String(repeating: "x", count: 43)))
        for suffix in ["&code=duplicate", "&state=duplicate", "&iss=duplicate", "&error=access_denied", "#fragment"] {
            XCTAssertNil(NativeAccountCallback.localRequest(URL(string: raw + suffix)!, callback: callback, origin: origin))
        }
        for bad in ["com.other.app.auth:/auth/callback", "com.inkmemory.example.mcp:/oauth/callback", "com.inkmemory.example.auth://auth/callback", "com.inkmemory.example.auth:/auth/%63allback"] {
            XCTAssertNil(NativeAccountCallback.localRequest(URL(string: bad + "?" + raw.components(separatedBy: "?")[1])!, callback: callback, origin: origin))
        }
        for bad in ["https://dream.example", "https://localhost", "http://device.lan:5173"] {
            XCTAssertNil(NativeAccountCallback.localRequest(URL(string: raw)!, callback: callback, origin: URL(string: bad)!))
        }
        for bad in ["com.app.mcp:/oauth/callback", "com.app.auth:/auth/../auth/callback", callback.absoluteString + "?code=x", callback.absoluteString + "#fragment"] {
            XCTAssertNil(NativeAccountCallback.configuration(bad))
        }
    }

    func testSystemCallbackEmptyAuthorityPreservesTheOriginalQueryAndHTTPReceiver() throws {
        let query = "code=fixture%2Bcode&state=" + state + "&iss=https%3A%2F%2Fadmin.example%2Fapi%2Fauth"
        let serialized = callback.absoluteString.replacingOccurrences(of: ":/", with: ":///")
        let returned = try XCTUnwrap(URL(string: serialized + "?" + query))
        XCTAssertEqual(URLComponents(url: returned, resolvingAgainstBaseURL: false)?.host, "")
        XCTAssertTrue(NativeAccountCallback.targetMatches(returned, callback: callback))
        XCTAssertEqual(NativeAccountCallback.localRequest(returned, callback: callback, origin: origin, state: state)?.absoluteString,
                       origin.absoluteString + "/auth/callback?" + query)
        XCTAssertEqual(callback.absoluteString, "com.inkmemory.example.auth:/auth/callback")
        XCTAssertNil(NativeAccountCallback.configuration(serialized))
        XCTAssertNil(NativeAccountCallback.localRequest(returned, callback: callback, origin: origin, state: String(repeating: "x", count: 43)))
        for suffix in ["&code=duplicate", "&state=duplicate", "&iss=duplicate", "&error=access_denied", "#fragment"] {
            XCTAssertNil(URL(string: serialized + "?" + query + suffix).flatMap {
                NativeAccountCallback.localRequest($0, callback: callback, origin: origin, state: state)
            })
        }
        for bad in ["com.inkmemory.example.auth://auth/callback", "com.inkmemory.example.auth://:/auth/callback",
                    "com.inkmemory.example.auth://user@/auth/callback", "com.inkmemory.example.auth:////auth/callback",
                    "com.inkmemory.example.auth:///auth/callback/", "com.inkmemory.example.auth:///auth/%63allback",
                    "com.other.app.auth:///auth/callback"] {
            XCTAssertNil(URL(string: bad + "?" + query).flatMap {
                NativeAccountCallback.localRequest($0, callback: callback, origin: origin, state: state)
            })
        }
    }

    func testSystemCallbackEmptyFragmentPreservesTheOriginalQueryAndHTTPReceiver() throws {
        let query = "code=fixture%2Bcode&state=" + state + "&iss=https%3A%2F%2Fadmin.example%2Fapi%2Fauth"
        for target in [callback.absoluteString, callback.absoluteString.replacingOccurrences(of: ":/", with: ":///")] {
            let returned = try XCTUnwrap(URL(string: target + "?" + query + "#"))
            XCTAssertEqual(URLComponents(url: returned, resolvingAgainstBaseURL: false)?.fragment, "")
            XCTAssertTrue(NativeAccountCallback.targetMatches(returned, callback: callback))
            let local = try XCTUnwrap(NativeAccountCallback.localRequest(returned, callback: callback, origin: origin, state: state))
            XCTAssertEqual(local.absoluteString, origin.absoluteString + "/auth/callback?" + query)
            XCTAssertNil(local.fragment)
            XCTAssertNil(NativeAccountCallback.configuration(target + "#"))
            XCTAssertNil(NativeAccountCallback.localRequest(returned, callback: callback, origin: origin, state: String(repeating: "x", count: 43)))
            for suffix in ["&code=duplicate#", "&state=duplicate#", "&iss=duplicate#", "&error=access_denied#", "#fragment", "#%00", "#%23", "#/auth/callback", "#code=x"] {
                XCTAssertNil(URL(string: target + "?" + query + suffix).flatMap {
                    NativeAccountCallback.localRequest($0, callback: callback, origin: origin, state: state)
                })
            }
        }
    }

    func testOriginalAuthorizeClientPKCEAndReturnLocationStayIntact() throws {
        let admin = URL(string: "https://admin.example/auth/dream/google")!
        var components = URLComponents(string: "https://admin.example/api/auth/oauth2/authorize")!
        components.queryItems = ["response_type": "code", "client_id": "original-public-client", "redirect_uri": callback.absoluteString,
            "resource": "https://dream.example/api", "scope": "openid dream:read dream:write", "state": state,
            "nonce": String(repeating: "n", count: 43), "code_challenge": String(repeating: "c", count: 43), "code_challenge_method": "S256"].map { URLQueryItem(name: $0.key, value: $0.value) }
        let result = try XCTUnwrap(NativeAccountCallback.authorization(components.string!, admin: admin, callback: callback))
        let selected = URLComponents(url: result.url, resolvingAgainstBaseURL: false)!
        for item in components.queryItems! { XCTAssertEqual(selected.queryItems!.filter { $0.name == item.name }, [item]) }
        XCTAssertEqual(result.state, state)
        XCTAssertEqual(selected.queryItems!.filter { $0.name == "prompt" }, [URLQueryItem(name: "prompt", value: "login")])
        XCTAssertEqual(selected.queryItems!.filter { $0.name == "identity_provider" }, [URLQueryItem(name: "identity_provider", value: "google")])
        XCTAssertEqual(NativeAccountCallback.authorization(result.url.absoluteString, admin: admin, callback: callback)?.url, result.url)
        for name in ["redirect_uri", "client_id", "state", "nonce", "code_challenge", "code_challenge_method", "prompt", "identity_provider"] {
            var repeated = components
            repeated.queryItems?.append(URLQueryItem(name: name, value: "duplicate"))
            if name == "prompt" { repeated.queryItems?.append(URLQueryItem(name: name, value: "login")) }
            if name == "identity_provider" { repeated.queryItems?.append(URLQueryItem(name: "identity_provider", value: "google")) }
            XCTAssertNil(NativeAccountCallback.authorization(repeated.string!, admin: admin, callback: callback))
        }
        XCTAssertNil(NativeAccountCallback.authorization(components.string!, admin: URL(string: "https://other.example")!, callback: callback))
        components.queryItems = components.queryItems?.filter { $0.name != "redirect_uri" }
        components.queryItems?.append(URLQueryItem(name: "redirect_uri", value: "com.other.app.auth:/auth/callback"))
        XCTAssertNil(NativeAccountCallback.authorization(components.string!, admin: admin, callback: callback))
        XCTAssertEqual(NativeAccountCallback.returnLocation(URL(string: "http://localhost:5173/auth/sign-in?name=hello%20world&auth_error=google#fragment")!, origin: origin), "/auth/sign-in?name=hello%20world")
        XCTAssertEqual(NativeAccountCallback.returnLocation(URL(string: "http://localhost:5173/auth/sign-in?name=a%2Bb&spaces=a+b&%61uth_error=google")!, origin: origin), "/auth/sign-in?name=a%2Bb&spaces=a+b")
        XCTAssertNil(NativeAccountCallback.returnLocation(URL(string: "https://other.example/auth/sign-in")!, origin: origin))
    }

    func testGoogleActionRequiresTheOriginalOptionsResponseAndExactServerActions() throws {
        func data(_ google: String, extra: Bool = false) throws -> Data {
            var object = ["google_action": google, "password_action": "https://admin.example/auth/dream/password"]
            if extra { object["unregistered"] = "value" }
            return try JSONSerialization.data(withJSONObject: object)
        }
        let response = HTTPURLResponse(url: URL(string: "/auth/options", relativeTo: origin)!.absoluteURL, statusCode: 200, httpVersion: nil, headerFields: nil)!
        XCTAssertEqual(NativeAccountCallback.googleAction(try data("https://admin.example/auth/dream/google"), response: response, origin: origin)?.absoluteString, "https://admin.example/auth/dream/google")
        for bad in ["http://admin.example/auth/dream/google", "https://admin.example/auth/dream/google?changed=1", "https://user:secret@admin.example/auth/dream/google", "https://other.example/auth/dream/google"] {
            XCTAssertNil(NativeAccountCallback.googleAction(try data(bad), response: response, origin: origin))
        }
        XCTAssertNil(NativeAccountCallback.googleAction(try data("https://admin.example/auth/dream/google", extra: true), response: response, origin: origin))
        let foreign = HTTPURLResponse(url: URL(string: "https://other.example/auth/options")!, statusCode: 200, httpVersion: nil, headerFields: nil)!
        XCTAssertNil(NativeAccountCallback.googleAction(try data("https://admin.example/auth/dream/google"), response: foreign, origin: origin))
    }

    @MainActor func testLoginWindowIsolatesAdminAndSeedsOnlyLocalSessionBeforeObserving() throws {
        XCTAssertTrue(MobileHostViewController().websiteDataStore.isPersistent)
        let first = MobileHostViewController.accountLogin()
        let next = MobileHostViewController.accountLogin()
        XCTAssertFalse(first.websiteDataStore.isPersistent)
        XCTAssertFalse(next.websiteDataStore.isPersistent)
        XCTAssertFalse(first.websiteDataStore === next.websiteDataStore)
        let old = first.websiteDataStore.httpCookieStore
        let store = next.websiteDataStore.httpCookieStore
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [AccountProbeProtocol.self]
        let cookies = try XCTUnwrap(configuration.httpCookieStorage)
        let session = URLSession(configuration: configuration)
        defer { session.invalidateAndCancel(); AccountProbeProtocol.received = nil }
        func cookie(_ name: String, _ value: String, host: String = "localhost", path: String = "/") throws -> HTTPCookie {
            try XCTUnwrap(HTTPCookie(properties: [.domain: host, .path: path, .name: name, .value: value]))
        }
        let legacy = try cookie("better-auth.session_token", "old", host: "admin.example", path: "/api/auth")
        let placed = expectation(description: "prior login window contains the conflicting path")
        old.setCookie(legacy) { placed.fulfill() }
        wait(for: [placed], timeout: 5)
        let handle = try cookie("ink-dream-browser", "first")
        let transaction = try cookie("ink-dream-login", "pending")
        let unrelated = try cookie("better-auth.session_token", "local-admin")
        let foreign = try cookie(handle.name, "elsewhere", host: "other.example")
        let scoped = try cookie(transaction.name, "other-path", path: "/api/auth")
        [handle, transaction, unrelated, foreign, scoped].forEach(cookies.setCookie)
        AccountProbeProtocol.received = { _ in XCTFail("probe ran before presentation") }
        let probe = NativeLoginSessionProbe(origin: origin, store: store, session: session, cookieStorage: cookies) {
            XCTFail("unexpected session completion")
        }
        defer { probe.stop() }
        let seeded = expectation(description: "only the original BFF cookies reach the new login")
        probe.prepareWindow {
            store.getAllCookies { values in
                XCTAssertEqual(values.map(\.value).sorted(), ["first", "pending"])
                seeded.fulfill()
            }
        }
        wait(for: [seeded], timeout: 5)
        XCTAssertEqual(cookies.cookies?.count, 5)
        let replacement = try cookie(handle.name, "second")
        let changed = expectation(description: "new account is confirmed by the local callback")
        store.delete(transaction) {
            store.setCookie(legacy) {
                store.setCookie(replacement) { probe.copyWebCookies { changed.fulfill() } }
            }
        }
        wait(for: [changed], timeout: 5)
        XCTAssertEqual(cookies.cookies?.map(\.value).sorted(), ["elsewhere", "local-admin", "other-path", "second"])
        let preserved = expectation(description: "prior window remains untouched")
        old.getAllCookies { values in
            XCTAssertEqual(values.map(\.value), ["old"])
            preserved.fulfill()
        }
        wait(for: [preserved], timeout: 5)
    }

    @MainActor func testDismissDuringPreparationDoesNotPresentStaleWindow() throws {
        let window = MobileHostViewController.accountLogin()
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [AccountProbeProtocol.self]
        let cookies = try XCTUnwrap(configuration.httpCookieStorage)
        let session = URLSession(configuration: configuration)
        defer { session.invalidateAndCancel() }
        let probe = NativeLoginSessionProbe(origin: origin, store: window.websiteDataStore.httpCookieStore,
            session: session, cookieStorage: cookies) { XCTFail("cancelled probe completed") }
        let stale = expectation(description: "cancelled login cannot present")
        stale.isInverted = true
        probe.prepareWindow { stale.fulfill() }
        probe.stop()
        wait(for: [stale], timeout: 0.3)
    }

    @MainActor func testPausedCookieHandoffPreservesNativeResultThenResumesTheOriginalSessionProbe() throws {
        let dataStore = WKWebsiteDataStore.nonPersistent()
        let store = dataStore.httpCookieStore
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [AccountProbeProtocol.self]
        let cookies = try XCTUnwrap(configuration.httpCookieStorage)
        let session = URLSession(configuration: configuration)
        defer { session.invalidateAndCancel(); AccountProbeProtocol.received = nil }
        let stale = try XCTUnwrap(HTTPCookie(properties: [.domain: "localhost", .path: "/", .name: "ink-dream-login", .value: "fixture-old-transaction"]))
        let prepared = expectation(description: "old WK transaction")
        store.setCookie(stale) { prepared.fulfill() }
        wait(for: [prepared], timeout: 5)
        let authenticated = expectation(description: "original session verified after handoff")
        let probe = NativeLoginSessionProbe(origin: origin, store: store, session: session, cookieStorage: cookies) { authenticated.fulfill() }
        defer { probe.stop() }
        probe.check(); probe.pause()
        let fresh = try XCTUnwrap(HTTPCookie(properties: [.domain: "localhost", .path: "/", .name: "ink-dream-browser", .value: "fixture-new-handle"]))
        cookies.setCookie(fresh)
        AccountProbeProtocol.received = { request in
            XCTAssertEqual(request.url?.absoluteString, "http://localhost:5173/auth/session")
            XCTAssertFalse((request.value(forHTTPHeaderField: "Cookie") ?? "").contains("fixture-old-transaction"))
        }
        let copied = expectation(description: "Native result copied before probe resumes")
        probe.copyNativeCookies { copied.fulfill() }
        wait(for: [copied], timeout: 5)
        XCTAssertEqual(cookies.cookies(for: origin)?.first(where: { $0.name == fresh.name })?.value, fresh.value)
        let observed = expectation(description: "WK accepted native handle and removed transaction")
        store.getAllCookies { values in
            XCTAssertEqual(values.first(where: { $0.name == fresh.name })?.value, fresh.value)
            XCTAssertNil(values.first(where: { $0.name == stale.name }))
            observed.fulfill()
        }
        wait(for: [observed], timeout: 5)
        probe.resume()
        wait(for: [authenticated], timeout: 5)
    }

    @MainActor func testRealWKCallbackUsesManualHTTPRedirectCookiesAndOriginalSessionBeforeCompletion() throws {
        try runRealWKCallback(serializedCallback: callback.absoluteString)
    }

    @MainActor func testRealWKSystemCallbackEmptyAuthorityUsesTheOriginalSessionBeforeCompletion() throws {
        try runRealWKCallback(serializedCallback: callback.absoluteString.replacingOccurrences(of: ":/", with: ":///"))
    }

    @MainActor func testRealWKSystemCallbackEmptyFragmentUsesTheOriginalSessionBeforeCompletion() throws {
        try runRealWKCallback(serializedCallback: callback.absoluteString, emptyFragment: true)
    }

    @MainActor private func runRealWKCallback(serializedCallback: String, emptyFragment: Bool = false) throws {
        let server = try AccountHTTPFixture()
        defer { server.stop() }
        var local: URL?
        let listening = expectation(description: "App-owned loopback HTTP fixture")
        server.start { local = $0; listening.fulfill() }
        wait(for: [listening], timeout: 5)
        let origin = try XCTUnwrap(local)
        let store = MobileHostViewController.accountLogin().websiteDataStore
        let cookie = try XCTUnwrap(HTTPCookie(properties: [.domain: "127.0.0.1", .path: "/", .name: "ink-dream-login", .value: "fixture-original-transaction"]))
        let configured = expectation(description: "original transaction in retained WK document")
        store.httpCookieStore.setCookie(cookie) { configured.fulfill() }
        wait(for: [configured], timeout: 5)
        let authenticated = expectation(description: "original session endpoint accepted after callback")
        let probe = NativeLoginSessionProbe(origin: origin, store: store.httpCookieStore) { authenticated.fulfill() }
        let navigation = UINavigationController()
        let transferred = expectation(description: "native Cookie handoff completed")
        let account = NativeAccountLogin(origin: origin, callback: callback, navigation: navigation, probe: probe, chinese: false) { transferred.fulfill() }
        defer {
            account.cancel(); probe.stop()
            for cookie in HTTPCookieStorage.shared.cookies(for: origin) ?? [] { HTTPCookieStorage.shared.deleteCookie(cookie) }
        }
        let loaded = expectation(description: "retained WK source loaded")
        let delegate = AccountNavigationFixture(account: account, loaded: loaded)
        let configuration = WKWebViewConfiguration(); configuration.websiteDataStore = store
        let web = WKWebView(frame: .zero, configuration: configuration); web.navigationDelegate = delegate
        web.loadHTMLString("<html><body>Account callback transport qualification</body></html>", baseURL: origin)
        wait(for: [loaded], timeout: 5)
        let returned = serializedCallback + "?code=fixture%2Bcode&state=" + state + "&iss=https%3A%2F%2Fadmin.example%2Fapi%2Fauth" + (emptyFragment ? "#" : "")
        let encoded = String(data: try JSONSerialization.data(withJSONObject: [returned]), encoding: .utf8)!
        web.evaluateJavaScript("window.location.href = \(encoded)[0]") { _, _ in }
        wait(for: [transferred, authenticated], timeout: 10)
        XCTAssertEqual(server.paths().count, 2)
        XCTAssertTrue(server.paths().first?.hasPrefix("/auth/callback?") == true)
        XCTAssertEqual(server.paths().last, "/auth/session")
    }
}
