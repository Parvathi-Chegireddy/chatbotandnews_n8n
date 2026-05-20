package com.chatbot.controller;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AskController {

    private final RestTemplate restTemplate = new RestTemplate();

    private static final String OLLAMA_URL = "http://localhost:11434/api/chat";
    private static final String MODEL      = "llama3";

    /**
     * POST /api/ask
     * Body:     { "question": "your question here" }
     * Response: { "answer": "AI answer" }
     *
     * Called by the React chatbot UI.
     * Forwards the question directly to Ollama (llama3) running locally.
     */
    @PostMapping("/ask")
    public ResponseEntity<Map<String, String>> ask(@RequestBody Map<String, String> body) {
        String question = body.get("question");

        if (question == null || question.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Question cannot be empty"));
        }

        try {
            Map<String, Object> ollamaRequest = Map.of(
                "model",    MODEL,
                "stream",   false,
                "messages", List.of(
                    Map.of("role", "system",
                           "content", "You are a helpful AI assistant. Answer clearly and concisely."),
                    Map.of("role", "user", "content", question)
                )
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(ollamaRequest, headers);

            ResponseEntity<Map> response =
                restTemplate.postForEntity(OLLAMA_URL, request, Map.class);

            if (response.getBody() == null) {
                return ResponseEntity.ok(Map.of("error", "Ollama returned empty response"));
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> message =
                (Map<String, Object>) response.getBody().get("message");
            String answer = (String) message.get("content");

            return ResponseEntity.ok(Map.of("answer", answer));

        } catch (Exception e) {
            System.err.println("Ollama error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to reach Ollama: " + e.getMessage()));
        }
    }

    /**
     * GET /api/health
     * Simple health check — returns { "status": "UP" }
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
            "status",  "UP",
            "service", "Ollama Chatbot + News Mailer"
        ));
    }
}
