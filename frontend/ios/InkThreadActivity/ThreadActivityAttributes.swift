// [Input] An authenticated account and the last observation of its selected local task.
// [Output] Backwards-readable ActivityKit state and a URL opening the exact chat.
// [Pos] Shared app/extension display contract. The URL carries routing hints only.
import ActivityKit
import Foundation

struct ThreadActivityAttributes: ActivityAttributes {
    var ownerId: String? = nil

    struct ContentState: Codable, Hashable {
        var hasActiveThread: Bool
        var threadId: String? = nil
        var phase: String? = nil
        var title: String? = nil
        var observedAt: Date? = nil
    }

    func conversationURL(for state: ContentState) -> URL? {
        guard let ownerId, !ownerId.isEmpty, let threadId = state.threadId, !threadId.isEmpty else {
            return nil
        }
        let unreserved = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._~")
        guard let segment = threadId.addingPercentEncoding(withAllowedCharacters: unreserved) else { return nil }
        var components = URLComponents()
        components.scheme = "inkdream"
        components.host = "chat"
        components.percentEncodedPath = "/thread/" + segment
        components.queryItems = [URLQueryItem(name: "owner", value: ownerId)]
        return components.url
    }
}
