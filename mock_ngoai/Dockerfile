# Hệ thống ngoài giả lập cho plugin (lịch công tác, ServiceDesk). Build context: thư mục gốc của repo
FROM python:3.14-slim@sha256:51dafde81dbdb6ebde285137a295cf18a47ca95234fe388a343719cb97305b3d
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
RUN pip install fastapi==0.142.2 starlette==1.7.0 uvicorn==0.54.0 pydantic==2.13.5 pydantic_core==2.46.5 && useradd -m -u 10002 mock
WORKDIR /srv/mock
COPY mock_ngoai/he_thong.py mock_ngoai/app.py ./
USER mock
EXPOSE 9100
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "9100"]
