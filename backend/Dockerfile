# Multi-stage production Dockerfile for Railway
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN chmod +x mvnw && ./mvnw --batch-mode --no-transfer-progress dependency:go-offline

COPY src src
RUN ./mvnw --batch-mode --no-transfer-progress -DskipTests package

FROM eclipse-temurin:25-jre
WORKDIR /app

RUN groupadd --system retailflow && useradd --system --gid retailflow retailflow
COPY --from=build /app/target/*.jar app.jar
RUN chown retailflow:retailflow app.jar

USER retailflow
EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
