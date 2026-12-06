FROM eclipse-temurin:17-jdk AS builder

WORKDIR /build

COPY lib/ ./lib/
COPY src/ ./src/

RUN find src -name '*.java' > sources.txt \
    && javac -encoding UTF-8 -d out -cp "lib/*" @sources.txt

FROM eclipse-temurin:17-jre

WORKDIR /app

ENV TZ=America/Fortaleza

COPY --from=builder /build/out ./out
COPY lib/ ./lib/
COPY web/ ./web/

RUN mkdir -p /app/data

EXPOSE 8080

VOLUME ["/app/data"]

ENTRYPOINT ["java", "-cp", "out:lib/*", "biblioteca.Main"]
CMD ["8080"]
