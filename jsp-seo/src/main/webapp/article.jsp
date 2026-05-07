<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<%@ taglib prefix="fn" uri="jakarta.tags.functions" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><c:out value="${title}" default="News Aggregator"/></title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/styles.css">
    <link rel="canonical" href="${pageContext.request.contextPath}/article?id=${fn:escapeXml(articleId)}">

    <!-- Open Graph -->
    <meta property="og:type" content="article">
    <meta property="og:title" content="${fn:escapeXml(not empty title ? title : 'News Aggregator')}">
    <meta property="og:description" content="${fn:escapeXml(not empty description ? description : 'Read the latest news')}">
    <meta property="og:image" content="${fn:escapeXml(not empty imageUrl ? imageUrl : '')}">
    <meta property="og:url" content="${pageContext.request.contextPath}/article?id=${fn:escapeXml(articleId)}">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${fn:escapeXml(not empty title ? title : 'News Aggregator')}">
    <meta name="twitter:description" content="${fn:escapeXml(not empty description ? description : 'Read the latest news')}">
    <meta name="twitter:image" content="${fn:escapeXml(not empty imageUrl ? imageUrl : '')}">
</head>
<body>
    <article class="article-page">
        <h1><c:out value="${title}"/></h1>
        <div class="meta">
            <c:if test="${not empty source}">
                <span class="source">Source: <c:out value="${source}"/></span>
            </c:if>
            <c:if test="${not empty publishedAt}">
                <time><c:out value="${publishedAt}"/></time>
            </c:if>
            <c:if test="${not empty category}">
                <span class="category"><c:out value="${category}"/></span>
            </c:if>
        </div>
        <c:if test="${not empty imageUrl}">
            <img src="${fn:escapeXml(imageUrl)}" alt="${fn:escapeXml(title)}" class="hero-image">
        </c:if>
        <p class="description"><c:out value="${description}"/></p>
        <c:if test="${not empty link}">
            <a href="${fn:escapeXml(link)}" class="original-link" rel="noopener" target="_blank">Read original article &rarr;</a>
        </c:if>
    </article>
    <footer><a href="${pageContext.request.contextPath}/">&#8592; Back to Home</a></footer>
</body>
</html>
