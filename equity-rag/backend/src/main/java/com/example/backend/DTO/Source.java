package com.example.backend.DTO;

public record Source(
        String source,
        Object page,
        String snippet,
        double score
) {}
