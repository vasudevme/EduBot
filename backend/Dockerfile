# 1. Official Python 3.12 slim base image
FROM python:3.12-slim

# 2. Prevent Python from writing .pyc files and buffer stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# 3. Set working directory in container
WORKDIR /app

# 4. Copy requirements and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copy backend application code
COPY . .

# 6. Expose port 8000
EXPOSE 8000

# 7. Start Uvicorn server for production
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
