# [Sync] 2026-12-18: Retain only the identity of the current native continuation across process death.
# [Input] Native request generation, authenticated Chat identity and an accepted Factory producer.
# [Output] Event-loop-owned acceptance, waiting, release and targeted expiry.
# [Pos] Private iOS composition state. The application process owns all handles.
from dataclasses import asdict, dataclass
from hashlib import sha256
import json
import os
from pathlib import Path
from uuid import uuid4


submissions = {}
_process_id = str(uuid4())


def _claim_path(actor, thread_id):
    # The host supplies this root. Never put continuation authority in an Agent workspace.
    key = sha256(json.dumps([actor, thread_id]).encode()).hexdigest()
    return Path(os.environ["AGENT_CWD"]).parent / "chat-dispatch" / key


@dataclass(frozen=True)
class _Claim:
    process: str
    actor: str
    thread: str
    message: str
    turn: str
    owner: str
    prepared: int | None

    def save(self):
        path = _claim_path(self.actor, self.thread)
        path.parent.mkdir(mode=0o700, exist_ok=True)
        pending = path.with_suffix(".tmp")
        with pending.open("w", encoding="utf-8") as output:
            os.fchmod(output.fileno(), 0o600)
            json.dump(asdict(self), output)
        pending.replace(path)

    @classmethod
    def read(cls, actor, thread_id):
        try:
            value = cls(**json.loads(_claim_path(actor, thread_id).read_text()))
        except (OSError, ValueError, TypeError):
            return None
        if (value.actor != actor or value.thread != thread_id
                or not all(isinstance(item, str) and item for item in
                           (value.process, value.message, value.turn, value.owner))
                or value.prepared is not None and (type(value.prepared) is not int or value.prepared < 1)):
            return None
        return value


def previous_dispatch(actor, entry):
    """Return a conditional progress request only for a dead local producer."""
    from services.admin_data.continuation_data import ProgressInput

    claim = _Claim.read(actor, entry.thread_id)
    if (claim is None or claim.process == _process_id or entry.status != "dispatching"
            or claim.message != entry.message_id or claim.turn != entry.dispatch_turn_id):
        return None
    # Before claim returns the producer cannot have armed the query. Admin
    # independently verifies phase, owner, turn and revision on the actual write.
    if claim.prepared is None or entry.revision == claim.prepared:
        action = "fail_before_query"
    elif entry.revision == claim.prepared + 1:
        action = "fail_after_query"
    else:
        return None
    return ProgressInput(thread_id=entry.thread_id, message_id=entry.message_id, owner=claim.owner,
                         dispatch_turn_id=claim.turn, expected_revision=entry.revision, action=action)


class _NativeChatSubmission:
    """One native HTTP dispatch and its exact Factory-owned turn."""
    def __init__(self, token, owner, thread_id, message_id):
        self.token = token
        self.owner = owner
        self.thread_id = thread_id
        self.message_id = message_id
        self.claimed = False
        self.closed = False
        self.turn_id = None
        self.stop = None
        self.pending = set()

    previous_dispatch = staticmethod(previous_dispatch)

    def remember_claim(self, owner, prepared=None):
        _Claim(_process_id, self.owner, self.thread_id, self.message_id,
               self.turn_id, owner, prepared).save()

    def forget_claim(self):
        claim = _Claim.read(self.owner, self.thread_id)
        if (claim and claim.process == _process_id and claim.message == self.message_id
                and claim.turn == self.turn_id):
            try:
                _claim_path(self.owner, self.thread_id).unlink(missing_ok=True)
            except OSError:
                pass  # A settled Admin row cannot be mistaken for dispatching.

    @property
    def can_start(self):
        return not self.closed

    def _notify(self, phase):
        try:
            from _dream_native import chat_submission as publish
            publish(json.dumps({"token": self.token, "phase": phase, "turnId": self.turn_id}))
        except Exception:
            # The observer cannot change the producer's outcome.
            pass

    def accept(self, turn_id, task, stop):
        self.turn_id = turn_id
        self.stop = stop
        task.add_done_callback(self.finish)
        self._notify("accepted")

    def finish(self, _task=None):
        if self.closed:
            return
        self.closed = True
        submissions.pop(self.token, None)
        self._notify("finished")

    def waiting(self, call_id):
        if not self.closed:
            self.pending.add(call_id)
            self._notify("waiting")

    def resumed(self, call_id):
        if call_id in self.pending:
            self.pending.remove(call_id)
            if not self.closed and not self.pending:
                self._notify("running")


def resolve_submission(token, actor, thread_id, message_id):
    submission = submissions.get(token)
    if (submission is None or submission.claimed or submission.closed
            or (submission.owner is not None and submission.owner != actor)
            or submission.thread_id != thread_id or submission.message_id != message_id):
        return None
    submission.owner = actor
    submission.claimed = True
    return submission


async def apply_submission(value):
    token, action = value["token"], value["action"]
    submission = submissions.get(token)
    if action == "register":
        if submission is not None:
            raise ValueError("Native submission is already registered")
        submissions[token] = _NativeChatSubmission(
            token, value.get("owner"), value["threadId"], value["messageId"],
        )
    elif submission is not None and (action != "unaccepted" or submission.turn_id is None):
        submission.finish()
        if action == "expire" and submission.stop is not None and not submission.pending:
            return await submission.stop()
    return {}


