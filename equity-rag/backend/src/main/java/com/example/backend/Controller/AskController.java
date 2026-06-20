package com.example.backend.Controller;

import com.example.backend.DTO.AskResponse;
import com.example.backend.DTO.ErrorResponse;
import com.example.backend.Service.PythonRagService;
import com.example.backend.Service.PythonServiceException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class AskController {

    private final PythonRagService pythonRagService;

    public AskController(PythonRagService pythonRagService) {
        this.pythonRagService = pythonRagService;
    }

    @PostMapping("/ask")
    public ResponseEntity<?> ask(@RequestBody(required = false) Map<String, String> body) {

        if (body == null) {
            return ResponseEntity.badRequest().body(new ErrorResponse("Request body missing"));
        }

        String question = body.get("question");

        if (question == null || question.isBlank()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("question is required"));
        }

        try {
            AskResponse result = pythonRagService.ask(question);
            return ResponseEntity.ok(result);
        } catch (PythonServiceException e) {
            return ResponseEntity
                    .status(e.getStatusCode() >= 400 ? e.getStatusCode() : 502)
                    .body(new ErrorResponse(e.getMessage()));
        }
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        boolean pythonUp = pythonRagService.isHealthy();
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "pythonService", pythonUp ? "UP" : "DOWN"
        ));
    }
}