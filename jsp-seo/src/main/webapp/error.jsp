<%@ page contentType="text/html;charset=UTF-8" language="java" isErrorPage="true" %>
<% response.setStatus(404); %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Article Not Found</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/styles.css">
</head>
<body>
    <div class="error-page">
        <h1>404 — Article Not Found</h1>
        <p>The requested article could not be found.</p>
        <a href="${pageContext.request.contextPath}/">&#8592; Back to Home</a>
    </div>
</body>
</html>
