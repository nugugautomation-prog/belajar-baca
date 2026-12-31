FROM node:22-alpine
WORKDIR /srv
COPY server.mjs ./
COPY app ./app
RUN mkdir -p /data && chown node:node /data
ENV NODE_ENV=production PORT=8080 DATA_DIR=/data
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD wget -qO- http://127.0.0.1:8080/api/sehat || exit 1
CMD ["node", "server.mjs"]
