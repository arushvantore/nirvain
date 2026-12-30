FROM node:24-alpine
WORKDIR /app
COPY server.js .
RUN mkdir /data && chown node /data
ENV DATA_DIR=/data
USER node
EXPOSE 8787
HEALTHCHECK CMD wget -qO- http://127.0.0.1:${PORT:-8787}/health || exit 1
CMD ["node", "server.js"]
