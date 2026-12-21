#!/usr/bin/env python3
# [Sync] 2026-12-20: reuse the same side-chat adapter for a single-slot admission rejection.
# [Sync] 2026-12-20: select the queued side-chat provider only in a dedicated Simulator copy.
# [Sync] 2026-12-20: optionally add read-only Work directory responses to the isolated Simulator copy.
# [Sync] 2026-12-18: give the Simulator copy its own app and extension IDs, without OAuth schemes.
# [Sync] 2026-12-18: reuse the isolated storage adapter with production Service execution.
# [Input] The freshly built Simulator app, a new output path and an isolated loopback port.
# [Output] An ad-hoc signed qualification copy with explicit injected providers.
# [Pos] Simulator-only test assembly. The original app remains available for normal launch.
import argparse
import json
from pathlib import Path
import plistlib
import shutil
import socket
import subprocess


parser = argparse.ArgumentParser()
parser.add_argument("app", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--port", type=int, required=True)
providers = parser.add_mutually_exclusive_group()
providers.add_argument("--work-resources", action="store_true",
                       help="Fail the first connector read, then serve one mounted source in the QA app")
providers.add_argument("--side-chat", action="store_true",
                       help="Allow two simultaneous turns in the isolated side-chat fixture")
providers.add_argument("--side-chat-single", action="store_true",
                       help="Limit the isolated side-chat fixture to one running turn")
args = parser.parse_args()
source = args.app.resolve(strict=True)
target = args.output.resolve()
metadata = plistlib.loads((source / "Info.plist").read_bytes())
if (metadata.get("CFBundleIdentifier") != "com.inkmemory.mobile"
        or "iPhoneSimulator" not in metadata.get("CFBundleSupportedPlatforms", [])):
    parser.error("Use the original InkMemory iOS Simulator application")
if target.exists() or target.suffix != ".app":
    parser.error("Use a fresh qualification app path")
with socket.socket() as port:
    port.bind(("127.0.0.1", args.port))
shutil.copytree(source, target, symlinks=True)

# Keep the QA app, its data and its extension separate from the signed-in app.
app_id = metadata["CFBundleIdentifier"]
qa_id = app_id + ".uitests"
metadata["CFBundleIdentifier"] = qa_id
metadata["CFBundleDisplayName"] += " QA"
metadata.pop("CFBundleURLTypes", None)
(target / "Info.plist").write_bytes(plistlib.dumps(metadata, fmt=plistlib.FMT_BINARY))
for extension in (target / "PlugIns").glob("*.appex"):
    info = extension / "Info.plist"
    plugin = plistlib.loads(info.read_bytes())
    plugin["CFBundleIdentifier"] = plugin["CFBundleIdentifier"].replace(app_id + ".", qa_id + ".", 1)
    info.write_bytes(plistlib.dumps(plugin, fmt=plistlib.FMT_BINARY))
    subprocess.run(["codesign", "--force", "--sign", "-", str(extension)], check=True)

here = Path(__file__).resolve().parent
shutil.copy2(here.parents[2] / "backend/tests/ios_chat_recovery_fixture.py",
             target / "app/ios_chat_recovery_fixture.py")
shutil.copy2(here.parents[2] / "backend/tests/fixtures/continuation_persistence.py",
             target / "app/ios_recovery_storage.py")
provider = "ios_chat_recovery_fixture"
if args.work_resources or args.side_chat or args.side_chat_single:
    provider = "ios_work_resources_fixture" if args.work_resources else "ios_side_chat_fixture"
    shutil.copy2(here / f"{provider}.py", target / "app" / f"{provider}.py")
bind_option = ", single=True" if args.side_chat_single else ""
with (target / "app/mobile_runtime/ios.py").open("a") as composition:
    composition.write(f"""
async def _bind_runtime(endpoint):
    try:
        from {provider} import bind
        await bind(endpoint{bind_option})
    except Exception:
        import traceback
        traceback.print_exc()
        raise
""")

next_root = target / "next"
entry = next_root / json.loads((next_root / "mobile-manifest.json").read_text())["serverEntry"]
shutil.copy2(here / "chat-recovery-proxy.cjs", entry.parent)
entry.write_text("import './chat-recovery-proxy.cjs';\n" + entry.read_text())
(entry.parent / ".env.local").write_text(f"INK_ADMIN_DREAM_BASE_URL=http://127.0.0.1:{args.port}\n")
(target / "app/.env").unlink(missing_ok=True)

config = target / "node/host-config.json"
host = json.loads(config.read_text())
host["webOrigin"] = f"http://127.0.0.1:{args.port}"
config.write_text(json.dumps(host))
subprocess.run(["codesign", "--force", "--sign", "-", str(target)], check=True)
subprocess.run(["codesign", "--verify", "--deep", "--strict", str(target)], check=True)
print(f"Qualification app signed for {host['webOrigin']}")
