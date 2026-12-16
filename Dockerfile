FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .
COPY src/ ./src/
COPY templates/ ./templates/
COPY static/ ./static/

RUN mkdir -p /app/data

ENV DATABASE_PATH=/app/data/users.db
ENV PORT=5000

EXPOSE 5000

CMD ["python", "-m", "flask", "--app", "main:create_app", "run", "--host=0.0.0.0", "--port=5000"]