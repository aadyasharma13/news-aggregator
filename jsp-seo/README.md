# News Aggregator — JSP SEO Tier

Server-side rendered article pages with Open Graph / Twitter Card meta tags for SEO and social sharing.

## Prerequisites

- JDK 17+
- Maven 3.8+
- Apache Tomcat 10+ (Jakarta EE 9+ / `jakarta.servlet.*`)

## Build

```bash
mvn package
```

Produces `target/news-seo.war`.

## Deploy

```bash
cp target/news-seo.war $CATALINA_HOME/webapps/
```

## Run Tomcat

```bash
$CATALINA_HOME/bin/catalina.sh run
# or
$CATALINA_HOME/bin/startup.sh
```

## Test

```
http://localhost:8080/news-seo/article?id=<ARTICLE_ID>
```

### Get an article ID from the backend

```bash
curl http://localhost:5000/api/articles | jq '.[0].id'
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `BACKEND_API_URL` | `http://localhost:5000` | Node backend base URL |
