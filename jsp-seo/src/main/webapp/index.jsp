<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>News Aggregator — SEO Tier</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/styles.css">
</head>
<body>
    <div class="landing">
        <h1>News Aggregator — SEO Tier</h1>
        <p>This tier renders server-side article pages with Open Graph and Twitter Card meta tags for SEO and social sharing.</p>
        <p>Access an article: <code>/article?id=&lt;ARTICLE_ID&gt;</code></p>
        <p>Example: <a href="${pageContext.request.contextPath}/article?id=507f1f77bcf86cd799439011">/article?id=507f1f77bcf86cd799439011</a></p>
    </div>
</body>
</html>
