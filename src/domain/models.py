from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

MAX_PLAYERS = 2
PREPARATION_SECONDS = 120
VALID_ROLES = ("antivirus", "virus")


@dataclass
class User:
    id: Optional[int]
    username: str
    username_key: str
    password_hash: str
    rating: int = 1000


@dataclass
class Player:
    user_id: int
    username: str
    role: Optional[str] = None


def make_initial_game_state(profile_id: str = "designer") -> Dict[str, Any]:
    return {
        "profile_id": profile_id,
        "phase": "preparation",
        "prep_end_ts": None,
        "file_states": {},
        "deleted_folders": [],
        "extra_downloads": [],
        "bad_processes": [],
        "desktop_junk": [],
        "sabotage_events": [],
        "notes": {},
        "paint_strokes": [],
        "paint_clear_ver": 0,
        "av_signature": 0,
        "av_quarantine_open": False,
        "final_fails": {
            "virus": 0,
            "antivirus": 0,
        },
        "final": {
            "active": False,
            "initiator": "virus",
            "virus_hp": 1000,
            "virus_max_hp": 1000,
            "av_hp": 1000,
            "av_max_hp": 1000,
            "started_ts": None,
            "events": [],
        },
        "winner": None,
        "win_reason": "",
    }


@dataclass
class Room:
    code: str
    host_id: int
    phase: str = "waiting"
    players: List[Player] = field(default_factory=list)
    game: Dict[str, Any] = field(default_factory=make_initial_game_state)

    def find_player(self, user_id: int) -> Optional[Player]:
        for player in self.players:
            if player.user_id == user_id:
                return player
        return None

    def is_role_taken_by_other(self, user_id: int, role: str) -> bool:
        return any(p.user_id != user_id and p.role == role for p in self.players)

    def all_players_ready(self) -> bool:
        return len(self.players) == MAX_PLAYERS and all(bool(p.role) for p in self.players)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "code": self.code,
            "host_id": self.host_id,
            "phase": self.phase,
            "max_players": MAX_PLAYERS,
            "players": [
                {
                    "user_id": p.user_id,
                    "username": p.username,
                    "is_host": p.user_id == self.host_id,
                    "role": p.role,
                }
                for p in self.players
            ],
        }
