# Multi-stage build for Rust backend + React frontend

# Stage 1: Build React frontend
FROM node:26.15.1-alpine3.25 AS frontend-builder
WORKDIR /app/client
COPY client/package*.json ./
# Vite and the build plugins are devDependencies, so install everything;
# only the static build output leaves this stage.
RUN npm ci
COPY client/ ./
RUN npm run build

# Stage 2: Build Rust backend
FROM rust:1.101.0-slim-trixie AS backend-builder
WORKDIR /app

# Compile bundled SQLite and other native dependencies.
RUN apt-get update && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml Cargo.lock ./
COPY src/ ./src/
RUN cargo build --release --locked

# Stage 3: Runtime
FROM debian:trixie-slim
WORKDIR /app

# Install runtime dependencies
RUN apt-get update && apt-get install -y \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy backend binary
COPY --from=backend-builder /app/target/release/steady-pocket ./

# Copy frontend build
RUN mkdir -p /app/client
COPY --from=frontend-builder /app/client/build ./client/build

# Create directory for SQLite database
RUN mkdir -p /app/data

# Set environment variables
ENV SERVER_ADDR=0.0.0.0:8081
ENV DATABASE_URL=sqlite:/app/data/steady-pocket.db

# Expose port
EXPOSE 8081

# Run the application
CMD ["./steady-pocket"]
