FROM python:3.11-slim as builder
WORKDIR /workspace
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt ./
RUN apt-get update && apt-get install -y build-essential libpq-dev && rm -rf /var/lib/apt/lists/*
RUN pip install --upgrade pip && pip wheel --no-cache-dir --no-deps -r requirements.txt -w /wheels

FROM python:3.11-slim
WORKDIR /workspace
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
RUN addgroup --system app && adduser --system --group app
COPY --from=builder /wheels /wheels
RUN pip install --no-cache-dir /wheels/*
COPY . /workspace
RUN chown -R app:app /workspace
USER app
EXPOSE 8000
CMD ["./start.sh"]
