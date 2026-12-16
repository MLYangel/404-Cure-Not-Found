# 404: Cure Not Found (Denial OS)

Многопользовательская веб-игра-симулятор противодействия компьютерным вирусам в сеттинге виртуальной операционной системы **Denial OS**. Поддерживает сетевой режим **PvP** (2 игрока по 5-значному коду комнаты) и одиночный режим **PvE** против локального адаптивного ИИ-бота.

## Стек технологий

- **Backend:** Python 3.11+, Flask, Werkzeug, SQLite (`users.db`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Тестирование:** pytest, pytest-cov, requests

## Архитектура проекта

Серверная часть организована по принципам гексагональной архитектуры (Ports & Adapters):

- `main.py` — точка входа и Composition Root (`create_app()`)
- `src/domain/` — сущности предметной области (`models.py`) и бизнес-исключения (`exceptions.py`)
- `src/application/` — порты хранилищ (`ports.py`), сервисы авторизации (`auth_service.py`) и комнат (`room_service.py`)
- `src/infrastructure/` — HTTP-маршруты и `/health` (`web.py`), адаптер SQLite (`database.py`), оперативное хранилище комнат (`memory_storage.py`)
- `templates/`, `static/` — HTML-шаблоны, стили, медиа и игровой клиент Denial OS (`static/js/game.js`)
- `tests/` — модульные (`tests/unit/`) и интеграционные (`tests/integration/`) тесты
- `e2e/` — сквозные тесты (E2E, Security, Performance)

## Установка и локальный запуск

> В Windows вместо `python` рекомендуется использовать `py`.

```bash
# 1. Клонирование репозитория
git clone https://github.com/MLYangel/404-Cure-Not-Found.git
cd 404-Cure-Not-Found

# 2. Создание и активация виртуального окружения (опционально)
py -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate

# 3. Установка зависимостей приложения
py -m pip install -r requirements.txt

# 4. Запуск сервера (БД users.db создаётся автоматически)
py main.py