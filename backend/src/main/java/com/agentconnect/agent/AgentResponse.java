package com.agentconnect.agent;

import java.time.Instant;
import java.util.List;

public record AgentResponse(
        Long id,
        String name,
        String company,
        String description,
        List<String> interests,
        Instant createdAt
) {
    public static AgentResponse from(Agent agent) {
        return new AgentResponse(agent.getId(), agent.getName(), agent.getCompany(),
                agent.getDescription(), agent.getInterests(), agent.getCreatedAt());
    }
}
