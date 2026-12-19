# Node runs the Khagola compiler only in this stage.
FROM debian:trixie-slim AS build
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc libc6-dev libmicrohttpd-dev make nodejs && rm -rf /var/lib/apt/lists/*
WORKDIR /src
COPY Makefile ./
COPY compiler/ compiler/
COPY runtime/ runtime/
COPY server/ server/
COPY web/ web/
COPY src/ src/
RUN make server && strip build/khagola-server

FROM debian:trixie-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    libmicrohttpd12t64 && rm -rf /var/lib/apt/lists/*
COPY --from=build /src/build/khagola-server /usr/local/bin/khagola-server
ENV KH_BIND=0.0.0.0 PORT=8080
EXPOSE 8080
USER 65532:65532
ENTRYPOINT ["/usr/local/bin/khagola-server"]
