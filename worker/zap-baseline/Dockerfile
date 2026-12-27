FROM ghcr.io/zaproxy/zaproxy:stable

USER root
WORKDIR /opt/vigila
COPY server.py /opt/vigila/server.py
RUN chmod 0555 /opt/vigila/server.py
USER zap

ENV PORT=8080
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s CMD python3 -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/health', timeout=2)" || exit 1
CMD ["python3", "/opt/vigila/server.py"]
