FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM alpine:3.25
COPY --from=build /out/api /usr/local/bin/api
ENV GIN_MODE=release
USER nobody
EXPOSE 8080
CMD ["api"]
