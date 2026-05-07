package com.newsaggregator.seo;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URI;

public class ArticleServlet extends HttpServlet {

    private String getBackendUrl() {
        String env = System.getenv("BACKEND_API_URL");
        return (env != null && !env.isBlank()) ? env : "http://localhost:5001";
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String id = req.getParameter("id");
        if (id == null || id.isBlank()) {
            resp.setStatus(404);
            req.getRequestDispatcher("/error.jsp").forward(req, resp);
            return;
        }

        String url = getBackendUrl() + "/api/articles/" + id;
        HttpURLConnection conn = (HttpURLConnection) URI.create(url).toURL().openConnection();
        conn.setRequestMethod("GET");
        conn.setConnectTimeout(5000);
        conn.setReadTimeout(5000);

        int status = conn.getResponseCode();
        if (status != 200) {
            resp.setStatus(404);
            req.getRequestDispatcher("/error.jsp").forward(req, resp);
            return;
        }

        StringBuilder sb = new StringBuilder();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
        }

        JSONObject json = new JSONObject(sb.toString());
        req.setAttribute("articleId", json.optString("_id", json.optString("id", id)));
        req.setAttribute("title", json.optString("title", "Untitled"));
        req.setAttribute("description", json.optString("description", ""));
        req.setAttribute("imageUrl", json.optString("imageUrl", ""));
        req.setAttribute("source", json.optString("source", ""));
        req.setAttribute("publishedAt", json.optString("publishedAt", ""));
        req.setAttribute("link", json.optString("link", ""));
        req.setAttribute("category", json.optString("category", ""));

        req.getRequestDispatcher("/article.jsp").forward(req, resp);
    }
}
