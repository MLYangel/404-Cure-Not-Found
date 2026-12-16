from abc import ABC, abstractmethod
from typing import List, Optional
from src.domain.models import Room, User


class UserRepository(ABC):

    @abstractmethod
    def get_by_username_key(self, username_key: str) -> Optional[User]:
        raise NotImplementedError

    @abstractmethod
    def create(self, username: str, username_key: str, password_hash: str) -> User:
        raise NotImplementedError


class RoomRepository(ABC):

    @abstractmethod
    def get(self, code: str) -> Optional[Room]:
        raise NotImplementedError

    @abstractmethod
    def save(self, room: Room) -> None:
        raise NotImplementedError

    @abstractmethod
    def delete(self, code: str) -> None:
        raise NotImplementedError

    @abstractmethod
    def list_all(self) -> List[Room]:
        raise NotImplementedError

    @abstractmethod
    def exists(self, code: str) -> bool:
        raise NotImplementedError
