// [Input] Original authenticated session read and Factory observations from the embedded interpreter.
// [Output] An aggregate React Native snapshot and an account-bound, thread-addressed system activity.
// [Sync] 2026-11-27: project observed task phases and retain the matching conversation on the final card.
// [Pos] Native display adapter; no task control, background execution grant, polling or second runtime.
import Foundation
import ActivityKit
import UIKit

@MainActor
final class NativeThreadPresence {
    private var owner: String?
    private var expectedOwner: String?
    private var generation = UUID().uuidString
    private var sequence = 0
    private var observation: NSObjectProtocol?
    private var foregroundObservation: NSObjectProtocol?
    private var verification: URLSessionDataTask?
    private var session: URLSession?
    private let redirects = PresenceRedirectPolicy()
    private var task: Task<Void, Never>?
    private var revision = 0
    private var known = false
    private var subscribed = false
    private var requestedThread: String?
    private var threadId: String?
    private var phase: String?
    private var active = false
    private var observedAt: Double?
    var changed: (([String: Any]) -> Void)?

    init() {
        observation = NotificationCenter.default.addObserver(forName: Notification.Name("InkThreadPresenceObservation"), object: nil, queue: .main) { [weak self] event in
            guard let value = event.userInfo as? [String: Any] else { return }
            MainActor.assumeIsolated { self?.receive(value) }
        }
        foregroundObservation = NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main
        ) { [weak self] _ in
            MainActor.assumeIsolated { self?.reconcile() }
        }
        reconcile()
    }

    var snapshot: [String: Any] {
        var value: [String: Any] = ["known": known]
        if let owner { value["ownerId"] = owner }
        if known { value["hasActiveThread"] = active; value["observedAt"] = observedAt }
        return value
    }

    func configure(expected: String?, origin: URL?, completion: @escaping (Result<[String: Any], Error>) -> Void) {
        if expectedOwner == expected, expected != nil, owner == expected, subscribed { reconcile(); completion(.success(snapshot)); return }
        clear()
        expectedOwner = expected
        guard let expected, let origin else { completion(.success(snapshot)); return }
        let binding = generation
        var request = URLRequest(url: URL(string: "/auth/session", relativeTo: origin)!.absoluteURL)
        request.cachePolicy = .reloadIgnoringLocalCacheData
        let configuration = URLSessionConfiguration.default
        configuration.httpCookieStorage = .shared
        let verifier = URLSession(configuration: configuration, delegate: redirects, delegateQueue: nil)
        session = verifier
        verification = verifier.dataTask(with: request) { [weak self] data, response, error in
            Task { @MainActor in
                guard let self, self.generation == binding else { completion(.failure(CocoaError(.userCancelled))); return }
                guard error == nil, (response as? HTTPURLResponse)?.statusCode == 200,
                      let data, let body = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                      let user = body["user"] as? [String: Any], let identifier = user["id"],
                      String(describing: identifier) == expected else {
                    completion(.failure(NSError(domain: "InkMemory.ThreadPresence", code: 1, userInfo: [NSLocalizedDescriptionKey: "无法确认活跃状态所属会话。"])))
                    return
                }
                self.owner = expected
                EmbeddedDreamBackend.shared.configureThreadPresence(["actorId": expected, "generation": binding]) { result in
                    guard self.generation == binding else { completion(.failure(CocoaError(.userCancelled))); return }
                    if case .success = result { self.subscribed = true }
                    completion(result.map { _ in self.snapshot })
                }
            }
        }
        verification?.resume()
    }

    func receive(_ value: [String: Any]) {
        guard let owner, value["ownerId"] as? String == owner,
              value["generation"] as? String == generation,
              let incoming = value["sequence"] as? Int, incoming > sequence,
              let active = value["hasActiveThread"] as? Bool,
              let time = value["observedAt"] as? Double, time.isFinite else { return }
        let thread = value["threadId"] as? String
        let phase = value["phase"] as? String
        if active {
            guard let thread, !thread.isEmpty, let phase, ["running", "waiting", "stopping"].contains(phase) else { return }
        }
        sequence = incoming; known = true; self.active = active; observedAt = time
        threadId = thread
        self.phase = phase
        if !active { requestedThread = nil }
        changed?(snapshot)
        reconcile()
    }

    func clear() {
        let old = generation
        generation = UUID().uuidString; owner = nil; expectedOwner = nil
        known = false; subscribed = false; requestedThread = nil; sequence = 0; active = false
        observedAt = nil; threadId = nil; phase = nil; revision += 1
        verification?.cancel(); verification = nil; session?.invalidateAndCancel(); session = nil
        EmbeddedDreamBackend.shared.configureThreadPresence(["generation": old, "release": true]) { _ in }
        changed?(snapshot)
        reconcile()
    }

    private func reconcile() {
        revision += 1
        guard task == nil else { return }
        task = Task { [weak self] in
            guard let self else { return }
            var applied = -1
            while applied != self.revision {
                applied = self.revision
                let activities = Activity<ThreadActivityAttributes>.activities
                guard self.known, let account = self.owner else {
                    for activity in activities { await activity.end(nil, dismissalPolicy: .immediate) }
                    continue
                }
                let current = activities.first {
                    $0.attributes.ownerId == account && ($0.activityState == .active || $0.activityState == .stale)
                }
                for activity in activities where activity.id != current?.id {
                    await activity.end(nil, dismissalPolicy: .immediate)
                }
                guard applied == self.revision else { continue }
                let observed = self.observedAt.map { Date(timeIntervalSince1970: $0 / 1000) }
                guard self.active, let thread = self.threadId, let phase = self.phase else {
                    if let current {
                        var state = current.content.state
                        state.hasActiveThread = false
                        state.phase = "ended"
                        state.observedAt = observed
                        await current.end(ActivityContent(state: state, staleDate: nil), dismissalPolicy: .default)
                    }
                    continue
                }
                let state = ThreadActivityAttributes.ContentState(
                    hasActiveThread: true, threadId: thread, phase: phase, observedAt: observed)
                let content = ActivityContent(state: state, staleDate: nil)
                if let current {
                    self.requestedThread = thread
                    await current.update(content)
                } else if self.requestedThread != thread, UIApplication.shared.applicationState == .active,
                          ActivityAuthorizationInfo().areActivitiesEnabled {
                    do {
                        _ = try Activity.request(attributes: ThreadActivityAttributes(ownerId: account), content: content, pushType: nil)
                        self.requestedThread = thread
                    } catch { NSLog("Thread presence system display unavailable: %@", error.localizedDescription) }
                }
            }
            self.task = nil
        }
    }

    deinit {
        if let observation { NotificationCenter.default.removeObserver(observation) }
        if let foregroundObservation { NotificationCenter.default.removeObserver(foregroundObservation) }
        verification?.cancel(); session?.invalidateAndCancel()
    }
}

private final class PresenceRedirectPolicy: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask, willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest, completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}
