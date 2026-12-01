# Build frontend and backend together; no local Docker installation needed.
FROM node:24-bookworm-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --ignore-scripts
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml ./
COPY src ./src
COPY --from=frontend /frontend/dist/ ./src/main/resources/static/
RUN mvn -B -ntp package

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
RUN groupadd --system app && useradd --system --gid app app \
    && mkdir -p /app/uploads && chown app:app /app/uploads
COPY --from=build /build/target/bookexchange-0.0.1-SNAPSHOT.jar /app/app.jar
COPY database/supabase-ca.crt /app/supabase-ca.crt
ENV SPRING_PROFILES_ACTIVE=render
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60.0 -Djava.awt.headless=true"
USER app
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
