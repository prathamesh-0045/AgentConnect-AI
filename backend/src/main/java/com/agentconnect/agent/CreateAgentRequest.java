package com.agentconnect.agent;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateAgentRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Size(max = 100) String company,
        @Size(max = 500) String description,
        @Size(max = 20) List<@NotBlank @Size(max = 60) String> interests
) {}
