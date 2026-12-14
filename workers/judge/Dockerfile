# Java 채점용 Sandbox 이미지.
# sandbox-shim은 @cloudflare/sandbox의 Files가 쓰는 헬퍼다. 태그를 설치된 패키지 버전과 맞춘다.
# https://developers.cloudflare.com/sandbox/reference/#requirements
ARG SANDBOX_TOOLS_IMAGE=docker.io/cloudflare/sandbox:1.0.3
FROM ${SANDBOX_TOOLS_IMAGE} AS sandbox-tools

# Java 25 LTS (Eclipse Temurin)
FROM eclipse-temurin:25-jdk-alpine
RUN apk add --no-cache coreutils \
 && adduser -D -u 10001 runner \
 && mkdir -p /workspace && chown runner /workspace
COPY --from=sandbox-tools /usr/local/bin/sandbox-shim /usr/local/bin/sandbox-shim
COPY runner/run.sh /opt/judge/run.sh
RUN chmod 755 /opt/judge/run.sh
CMD ["sleep", "infinity"]
