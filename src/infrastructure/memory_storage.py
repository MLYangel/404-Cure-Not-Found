from typing import Dict, List, Optional
from src.application.ports import RoomRepository
from src.domain.models import Room


class InMemoryRoomRepository(RoomRepository):

    def __init__(self):
        self._rooms: Dict[str, Room] = {}

    def get(self, code: str) -> Optional[Room]:
        return self._rooms.get(code)

    def save(self, room: Room) -> None:
        self._rooms[room.code] = room

    def delete(self, code: str) -> None:
        self._rooms.pop(code, None)

    def list_all(self) -> List[Room]:
        return list(self._rooms.values())

    def exists(self, code: str) -> bool:
        return code in self._rooms
