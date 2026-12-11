import pytest
from src.application.auth_service import valid_username, valid_password

def test_valid_username_unicode_and_symbols():
    assert valid_username("Virus_2026") is True
    assert valid_username("Игрок.Один") is True
    assert valid_username("A-b") is True
    assert valid_username("A" * 20) is True
    assert valid_username("Ab") is False
    assert valid_username("A" * 21) is False
    assert valid_username("User@Name") is False
    assert valid_username(" User ") is False

def test_valid_password_limits():
    assert valid_password("12345678") is True
    assert valid_password("1234567") is False
    assert valid_password("a" * 128) is True
    assert valid_password("a" * 129) is False
