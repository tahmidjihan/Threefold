FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# System deps — wheels cover lxml/psycopg2-binary, keep image small
RUN apt-get update && apt-get install -y --no-install-recommends curl \
  && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY pipeline ./pipeline
COPY sql ./sql
COPY .env.example ./

# exports dir for CSV/JSON
RUN mkdir -p exports

# Default command runs the daily pipeline once (cron handles scheduling via compose or GitHub Actions)
CMD ["python", "-m", "pipeline.run_daily"]
