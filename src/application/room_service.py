import random
import string
import time
from typing import Any, Callable, Dict, Tuple

from src.application.ports import RoomRepository
from src.domain.exceptions import (
    InvalidRoleError,
    NotInRoomError,
    RoleAlreadyTakenError,
    RoomFullError,
    RoomNotFoundError,
    ValidationError,
)
from src.domain.models import (
    MAX_PLAYERS,
    PREPARATION_SECONDS,
    VALID_ROLES,
    Player,
    Room,
    make_initial_game_state,
)


class RoomService:

    def __init__(
        self,
        room_repository: RoomRepository,
        clock: Callable[[], float] = time.time,
    ):
        self._rooms = room_repository
        self._clock = clock

    def _generate_room_code(self) -> str:
        allowed_characters = string.ascii_uppercase + string.digits
        while True:
            room_code = "".join(random.choices(allowed_characters, k=5))
            if not self._rooms.exists(room_code):
                return room_code

    def _normalize_code(self, raw_code: str) -> str:
        return (raw_code or "").strip().upper()

    def _get_room_or_raise(self, raw_code: str) -> Room:
        room_code = self._normalize_code(raw_code)
        room = self._rooms.get(room_code)
        if room is None:
            raise RoomNotFoundError("ROOM_NOT_FOUND")
        return room

    def create_room(self, user_id: int, username: str, profile_id: str = "designer") -> Room:
        # Убираем игрока из предыдущих комнат и чистим пустые
        for existing_room in self._rooms.list_all():
            existing_room.players = [
                p for p in existing_room.players if p.user_id != user_id
            ]
            if not existing_room.players:
                self._rooms.delete(existing_room.code)
            else:
                self._rooms.save(existing_room)

        room_code = self._generate_room_code()
        room = Room(
            code=room_code,
            host_id=user_id,
            phase="waiting",
            players=[Player(user_id=user_id, username=username, role=None)],
            game=make_initial_game_state(profile_id),
        )
        self._rooms.save(room)
        return room

    def join_room(self, raw_code: str, user_id: int, username: str) -> Room:
        room_code = self._normalize_code(raw_code)
        if not room_code:
            raise ValidationError("ROOM_CODE_REQUIRED")

        room = self._rooms.get(room_code)
        if room is None:
            raise RoomNotFoundError("ROOM_NOT_FOUND")

        if room.find_player(user_id) is not None:
            return room

        if len(room.players) >= MAX_PLAYERS:
            raise RoomFullError("ROOM_FULL")

        room.players.append(Player(user_id=user_id, username=username, role=None))
        self._rooms.save(room)
        return room

    def get_room(self, raw_code: str) -> Room:
        return self._get_room_or_raise(raw_code)

    def choose_role(self, raw_code: str, user_id: int, raw_role: str) -> Room:
        room = self._get_room_or_raise(raw_code)
        selected_role = (raw_role or "").strip().lower()

        if selected_role not in VALID_ROLES:
            raise InvalidRoleError("INVALID_ROLE")

        current_player = room.find_player(user_id)
        if current_player is None:
            raise NotInRoomError("NOT_IN_ROOM")

        if room.is_role_taken_by_other(user_id, selected_role):
            raise RoleAlreadyTakenError("ROLE_TAKEN")

        current_player.role = selected_role

        if room.all_players_ready():
            room.phase = "preparation"
            if room.game["prep_end_ts"] is None:
                room.game["phase"] = "preparation"
                room.game["prep_end_ts"] = self._clock() + PREPARATION_SECONDS

        self._rooms.save(room)
        return room

    def leave_room(self, raw_code: str, user_id: int) -> None:
        room_code = self._normalize_code(raw_code)
        room = self._rooms.get(room_code)
        if room is None:
            return

        room.players = [p for p in room.players if p.user_id != user_id]
        if not room.players:
            self._rooms.delete(room_code)
            return

        if room.host_id == user_id:
            room.host_id = room.players[0].user_id
        self._rooms.save(room)

    def get_game_state(self, raw_code: str) -> Tuple[float, int, Dict[str, Any]]:
        room = self._get_room_or_raise(raw_code)
        game_state = room.game
        current_time = self._clock()

        if game_state["phase"] == "preparation":
            if game_state["prep_end_ts"] is None:
                game_state["prep_end_ts"] = current_time + PREPARATION_SECONDS
            elif current_time >= game_state["prep_end_ts"]:
                game_state["phase"] = "active"
                room.phase = "active"

        prep_seconds_left = 0
        if game_state["phase"] == "preparation":
            end_timestamp = game_state["prep_end_ts"] or current_time
            seconds_remaining = int(end_timestamp - current_time)
            if seconds_remaining > 0:
                prep_seconds_left = seconds_remaining

        self._rooms.save(room)
        return current_time, prep_seconds_left, game_state

    def apply_action(
        self,
        raw_code: str,
        username: str,
        action_type: str,
        action_payload: Dict[str, Any],
    ) -> None:
        room = self._get_room_or_raise(raw_code)
        game_state = room.game
        payload = action_payload or {}
        current_time = self._clock()

        if action_type == "finish_prep":
            game_state["phase"] = "active"
            room.phase = "active"
            game_state["prep_end_ts"] = current_time

        elif action_type == "file_update":
            file_id = payload.get("id")
            if file_id:
                file_state = game_state["file_states"].setdefault(file_id, {})
                allowed_keys = ("infected", "detected", "quarantined", "immuneUntil", "deleted")
                for field_name in allowed_keys:
                    if field_name in payload:
                        file_state[field_name] = payload[field_name]

                for downloaded_file in game_state["extra_downloads"]:
                    if downloaded_file["id"] == file_id:
                        for field_name in allowed_keys:
                            if field_name in payload:
                                downloaded_file[field_name] = payload[field_name]

        elif action_type == "delete_folder":
            folder_id = payload.get("folderId")
            if folder_id and folder_id not in game_state["deleted_folders"]:
                game_state["deleted_folders"].append(folder_id)

        elif action_type == "system_bsod":
            game_state["phase"] = "ended"
            room.phase = "ended"
            game_state["winner"] = "virus"
            game_state["win_reason"] = (
                payload.get("reason") or "Антивирус удалил критический системный объект!"
            )

        elif action_type == "proc_add":
            new_process = payload.get("proc")
            if new_process and not any(
                p["pid"] == new_process["pid"] for p in game_state["bad_processes"]
            ):
                game_state["bad_processes"].append(new_process)

        elif action_type == "proc_remove":
            target_pid = payload.get("pid")
            game_state["bad_processes"] = [
                p for p in game_state["bad_processes"] if p["pid"] != target_pid
            ]

        elif action_type == "proc_hide":
            target_pid = payload.get("pid")
            for process_item in game_state["bad_processes"]:
                if process_item["pid"] == target_pid:
                    process_item["hidden"] = True

        elif action_type == "sabotage":
            event_id = f"ev_{int(current_time * 1000)}_{random.randint(100, 999)}"
            game_state["sabotage_events"].append(
                {
                    "id": event_id,
                    "type": payload.get("sabotageType"),
                    "count": payload.get("count", 3),
                    "durSec": payload.get("durSec", 10),
                    "message": payload.get("message", ""),
                    "ts": current_time,
                }
            )
            if len(game_state["sabotage_events"]) > 60:
                game_state["sabotage_events"] = game_state["sabotage_events"][-60:]

        elif action_type == "junk_add":
            for new_junk in payload.get("items") or []:
                junk_id = new_junk.get("id")
                if junk_id and not any(
                    j["id"] == junk_id for j in game_state["desktop_junk"]
                ):
                    game_state["desktop_junk"].append(new_junk)

        elif action_type == "junk_remove":
            target_junk_id = payload.get("id")
            game_state["desktop_junk"] = [
                j for j in game_state["desktop_junk"] if j["id"] != target_junk_id
            ]

        elif action_type == "browser_download":
            downloaded_file = payload.get("file")
            if downloaded_file and not any(
                f["id"] == downloaded_file["id"] for f in game_state["extra_downloads"]
            ):
                game_state["extra_downloads"].append(downloaded_file)

            new_process = payload.get("proc")
            if new_process and not any(
                p["pid"] == new_process["pid"] for p in game_state["bad_processes"]
            ):
                game_state["bad_processes"].append(new_process)

            new_junk = payload.get("junk")
            if new_junk and not any(
                j["id"] == new_junk["id"] for j in game_state["desktop_junk"]
            ):
                game_state["desktop_junk"].append(new_junk)

        elif action_type == "note_update":
            file_id = payload.get("fileId") or "default_note"
            game_state["notes"][file_id] = {
                "text": payload.get("text", ""),
                "author": username,
                "ts": current_time,
            }

        elif action_type == "paint_stroke":
            stroke_data = payload.get("stroke")
            if stroke_data and stroke_data.get("points"):
                game_state["paint_strokes"].append(stroke_data)
                if len(game_state["paint_strokes"]) > 600:
                    game_state["paint_strokes"] = game_state["paint_strokes"][-600:]

        elif action_type == "paint_clear":
            game_state["paint_strokes"] = []
            game_state["paint_clear_ver"] += 1

        elif action_type == "av_signature_set":
            raw_value = int(payload.get("value", 0))
            game_state["av_signature"] = max(0, min(100, raw_value))

        elif action_type == "quarantine_window":
            game_state["av_quarantine_open"] = bool(payload.get("open", False))

        elif action_type == "final_start":
            final_state = game_state["final"]
            if not final_state["active"]:
                final_state["active"] = True
                final_state["initiator"] = payload.get("initiator", "virus")
                final_state["started_ts"] = current_time
                final_state["virus_max_hp"] = int(payload.get("virusMaxHp", 1000))
                final_state["av_max_hp"] = int(payload.get("avMaxHp", 1000))
                final_state["virus_hp"] = final_state["virus_max_hp"]
                final_state["av_hp"] = final_state["av_max_hp"]
                final_state["events"] = []

        elif action_type == "final_reset":
            final_state = game_state["final"]
            final_state["active"] = False
            final_state["events"] = []
            failed_role = payload.get("failedInitiator")
            if failed_role in VALID_ROLES:
                game_state["final_fails"][failed_role] = (
                    game_state["final_fails"].get(failed_role, 0) + 1
                )

        elif action_type == "final_cast":
            final_state = game_state["final"]
            final_event_id = f"fev_{int(current_time * 1000)}_{random.randint(100, 999)}"
            final_state["events"].append(
                {
                    "id": final_event_id,
                    "from": payload.get("from"),
                    "patterns": payload.get("patterns") or [],
                    "blueSoul": bool(payload.get("blueSoul", False)),
                    "label": payload.get("label") or "",
                    "ts": current_time,
                }
            )
            if len(final_state["events"]) > 50:
                final_state["events"] = final_state["events"][-50:]

        elif action_type == "final_hit":
            final_state = game_state["final"]
            target_role = payload.get("target")
            damage_amount = int(payload.get("dmg", 0))
            if target_role == "virus":
                final_state["virus_hp"] = max(0, final_state["virus_hp"] - damage_amount)
            elif target_role == "antivirus":
                final_state["av_hp"] = max(0, final_state["av_hp"] - damage_amount)

        elif action_type == "final_heal":
            final_state = game_state["final"]
            healed_role = payload.get("role")
            heal_amount = int(payload.get("amount", 0))
            if healed_role == "virus":
                final_state["virus_hp"] = min(
                    final_state["virus_max_hp"], final_state["virus_hp"] + heal_amount
                )
            elif healed_role == "antivirus":
                final_state["av_hp"] = min(
                    final_state["av_max_hp"], final_state["av_hp"] + heal_amount
                )

        self._rooms.save(room)
