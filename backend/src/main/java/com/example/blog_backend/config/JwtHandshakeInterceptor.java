package com.example.blog_backend.config;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import com.example.blog_backend.security.JwtUtil;

import java.util.Map;

public class JwtHandshakeInterceptor implements HandshakeInterceptor {

    private final JwtUtil JwtUtil;

    public JwtHandshakeInterceptor(JwtUtil JwtUtil) {
        this.JwtUtil = JwtUtil;
    }

    @SuppressWarnings("null")
    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response,
                                   WebSocketHandler wsHandler, Map<String, Object> attributes) throws Exception {

        String token = null;

        // Extract JWT from query param (ws://localhost:8080/ws?token=JWT)
        if (request instanceof org.springframework.http.server.ServletServerHttpRequest servletRequest) {
            HttpServletRequest httpRequest = servletRequest.getServletRequest();
            token = httpRequest.getParameter("token");
        }

        if (token != null && JwtUtil.validateToken(token)) {
            // Extract username from token
            String username = JwtUtil.extractUsername(token);
            attributes.put("username", username); // store in WebSocket session
            return true;
        }

        return false; // reject connection if invalid
    }

    @SuppressWarnings("null")
    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response,
                               WebSocketHandler wsHandler, Exception exception) {}
}
