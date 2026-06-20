package com.example.backend.DTO;

import java.util.List;

public record AskResponse(
        String answer,
        List<Source> sources
) {}
