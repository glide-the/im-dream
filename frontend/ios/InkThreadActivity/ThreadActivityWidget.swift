// [Input] The latest account-scoped task observation and the shared v4.2 face artwork.
// [Output] Lock Screen and Dynamic Island task state with an owned conversation link.
// [Pos] WidgetKit presentation only. The app produces task observations and handles navigation.
import ActivityKit
import SwiftUI
import WidgetKit

@main
struct ThreadActivityBundle: WidgetBundle {
    var body: some Widget { ThreadActivityWidget() }
}

private typealias TaskState = ThreadActivityAttributes.ContentState

private extension ThreadActivityAttributes.ContentState {
    var presentation: (text: String, compact: String, symbol: String) {
        switch phase {
        case "running": return ("正在处理", "处理中", "ellipsis")
        case "waiting": return ("等待回答", "待回答", "text.bubble")
        case "stopping": return ("正在停止", "停止中", "stop")
        case "completed": return ("任务已完成", "已完成", "checkmark")
        case "finished", "ended": return ("任务已结束", "已结束", "flag.checkered")
        case "cancelled", "stopped": return ("任务已停止", "已停止", "stop.fill")
        case "interrupted": return ("任务已中断", "已中断", "pause")
        case "failed": return ("任务失败", "失败", "exclamationmark")
        case nil where hasActiveThread: return ("正在处理", "处理中", "ellipsis")
        default: return ("结果待核实", "待核实", "questionmark")
        }
    }
}

private enum CardPalette {
    static let paper = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark
            ? UIColor(red: 0.16, green: 0.14, blue: 0.12, alpha: 1)
            : UIColor(red: 0.97, green: 0.95, blue: 0.92, alpha: 1)
    })
    static let ink = Color(uiColor: UIColor { traits in
        traits.userInterfaceStyle == .dark
            ? UIColor(red: 0.95, green: 0.91, blue: 0.85, alpha: 1)
            : UIColor(red: 0.25, green: 0.20, blue: 0.16, alpha: 1)
    })
    static let blue = Color(red: 0.38, green: 0.58, blue: 0.79)
}

/// The hands record the local time of the last observation, including while the app is suspended.
private struct TaskClockFace: View {
    let observedAt: Date?

    var body: some View {
        GeometryReader { geometry in
            let unit = min(geometry.size.width, geometry.size.height) / 1054
            let center = CGPoint(x: 525 * unit, y: 550 * unit)
            ZStack {
                Image("ActivityClockFace").resizable().scaledToFit()
                if let observedAt {
                    let time = Calendar.current.dateComponents([.hour, .minute, .second], from: observedAt)
                    hand(from: 674, to: 493, angle: ((time.hour ?? 0) % 12) * 30, center: center, unit: unit)
                        .stroke(CardPalette.ink, style: StrokeStyle(lineWidth: max(unit * 19, 0.9), lineCap: .round))
                    hand(from: 685, to: 401, angle: (time.minute ?? 0) * 6, center: center, unit: unit)
                        .stroke(CardPalette.ink.opacity(0.8), style: StrokeStyle(lineWidth: max(unit * 13, 0.7), lineCap: .round))
                    hand(from: 720, to: 359, angle: (time.second ?? 0) * 6, center: center, unit: unit)
                        .stroke(CardPalette.blue, style: StrokeStyle(lineWidth: max(unit * 6, 0.6), lineCap: .round))
                    Circle().fill(CardPalette.ink)
                        .frame(width: max(unit * 26, 2), height: max(unit * 26, 2))
                        .position(center)
                }
            }
        }
        .aspectRatio(1, contentMode: .fit)
        .accessibilityHidden(true)
    }

    private func hand(from: CGFloat, to: CGFloat, angle: Int, center: CGPoint, unit: CGFloat) -> Path {
        let radians = CGFloat(angle) * .pi / 180
        func point(_ y: CGFloat) -> CGPoint {
            let length = (650 - y) * unit
            return CGPoint(x: center.x + length * sin(radians), y: center.y - length * cos(radians))
        }
        return Path { path in
            path.move(to: point(from))
            path.addLine(to: point(to))
        }
    }
}

private struct TaskLockCard: View {
    let state: TaskState
    let canOpen: Bool

    var body: some View {
        HStack(spacing: 13) {
            TaskClockFace(observedAt: state.observedAt).frame(width: 76, height: 76)
            VStack(alignment: .leading, spacing: 4) {
                Text("Kastention")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.secondary)
                Text(verbatim: state.presentation.text)
                    .font(.title3.bold()).lineLimit(2)
                if let title = state.title, !title.isEmpty {
                    Text(verbatim: title).lineLimit(1).font(.subheadline).privacySensitive()
                } else if let time = state.observedAt {
                    HStack(spacing: 4) {
                        Text("更新于")
                        Text(time, style: .time)
                    }
                    .font(.caption).foregroundStyle(.secondary)
                }
            }
            Spacer(minLength: 0)
            if canOpen {
                Image(systemName: "chevron.forward")
                    .font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
                    .accessibilityHidden(true)
            }
        }
        .foregroundStyle(CardPalette.ink)
        .padding(.horizontal, 18)
        .padding(.vertical, 12)
        .accessibilityElement(children: .combine)
        .accessibilityHint(canOpen ? Text("打开对应对话") : Text(""))
        .accessibilityIdentifier("ink-task-lock-card")
    }
}

struct ThreadActivityWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: ThreadActivityAttributes.self) { context in
            let url = context.attributes.conversationURL(for: context.state)
            TaskLockCard(state: context.state, canOpen: url != nil)
                .activityBackgroundTint(CardPalette.paper)
                .activitySystemActionForegroundColor(CardPalette.ink)
                .widgetURL(url)
        } dynamicIsland: { context in
            let state = context.state
            let status = state.presentation
            return DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    TaskClockFace(observedAt: state.observedAt)
                        .frame(width: 52, height: 52).environment(\.colorScheme, .dark)
                }
                DynamicIslandExpandedRegion(.center) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Kastention").font(.caption).foregroundStyle(.secondary)
                        Text(verbatim: status.text).font(.headline)
                    }
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Image(systemName: status.symbol).foregroundStyle(CardPalette.blue)
                        .accessibilityHidden(true)
                }
            } compactLeading: {
                TaskClockFace(observedAt: state.observedAt)
                    .frame(width: 22, height: 22).environment(\.colorScheme, .dark)
            } compactTrailing: {
                Text(verbatim: status.compact).font(.caption2.bold()).lineLimit(1)
            } minimal: {
                Image(systemName: status.symbol).accessibilityLabel(Text(verbatim: status.text))
            }
            .widgetURL(context.attributes.conversationURL(for: state))
            .keylineTint(CardPalette.blue)
        }
    }
}
