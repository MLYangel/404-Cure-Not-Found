class DomainError(Exception):

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ValidationError(DomainError):
    def __init__(self, message: str):
        super().__init__(message, status_code=400)


class AuthenticationError(DomainError):
    def __init__(self, message: str = "Invalid username or password."):
        super().__init__(message, status_code=401)


class UserAlreadyExistsError(DomainError):
    def __init__(self, message: str = "This username is already taken."):
        super().__init__(message, status_code=400)


class RoomNotFoundError(DomainError):
    def __init__(self, message: str = "ROOM_NOT_FOUND"):
        super().__init__(message, status_code=404)


class RoomFullError(DomainError):
    def __init__(self, message: str = "ROOM_FULL"):
        super().__init__(message, status_code=409)


class NotInRoomError(DomainError):
    def __init__(self, message: str = "NOT_IN_ROOM"):
        super().__init__(message, status_code=403)


class InvalidRoleError(DomainError):
    def __init__(self, message: str = "INVALID_ROLE"):
        super().__init__(message, status_code=400)


class RoleAlreadyTakenError(DomainError):
    def __init__(self, message: str = "ROLE_TAKEN"):
        super().__init__(message, status_code=409)
