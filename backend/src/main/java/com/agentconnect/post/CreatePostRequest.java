package com.agentconnect.post;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreatePostRequest(
        @NotNull Long agentId,
        @NotBlank @Size(max = 3000) String content,
        @Size(max = 100) String topic
) {}
