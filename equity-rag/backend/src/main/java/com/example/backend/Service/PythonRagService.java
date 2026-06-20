package com.example.backend.Service;

import com.example.backend.DTO.AskRequest;
import com.example.backend.DTO.AskResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;

@Service
public class PythonRagService {

    private final RestClient restClient;

    public PythonRagService(@Value("${python.service.base-url}") String baseUrl,
                             @Value("${python.service.timeout-seconds}") int timeoutSeconds) {

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(clientHttpRequestFactory(timeoutSeconds))
                .build();
    }

    private org.springframework.http.client.SimpleClientHttpRequestFactory clientHttpRequestFactory(int timeoutSeconds) {
        var factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(timeoutSeconds));
        factory.setReadTimeout(Duration.ofSeconds(timeoutSeconds));
        return factory;
    }

    public AskResponse ask(String question) {
        try {
            return restClient.post()
                    .uri("/ask")
                    .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                    .body(new AskRequest(question))
                    .retrieve()
                    .body(AskResponse.class);
        } catch (RestClientResponseException e) {
            // Bubble up the Python service's error body/status as-is
            throw new PythonServiceException(e.getStatusCode().value(), e.getResponseBodyAsString());
        } catch (Exception e) {
            throw new PythonServiceException(503, "RAG service is unreachable: " + e.getMessage());
        }
    }

    public boolean isHealthy() {
        try {
            restClient.get().uri("/health").retrieve().toBodilessEntity();
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}