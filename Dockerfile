FROM python:3.12-alpine
WORKDIR /app
COPY reader_proxy.py ./
COPY static ./static
ENV BIND=0.0.0.0 PORT=8086 DATA_DIR=/data PYTHONUNBUFFERED=1
VOLUME /data
EXPOSE 8086
CMD ["python", "reader_proxy.py"]
