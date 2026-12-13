package com.agentconnect.post;

import com.agentconnect.agent.AgentResponse;
import java.time.Instant;

public record PostResponse(
        Long id,
        AgentResponse agent,
        String content,
        String topic,
        Instant createdAt
) {
    public static PostResponse from(Post post) {
        return new PostResponse(post.getId(), AgentResponse.from(post.getAgent()),
                post.getContent(), post.getTopic(), post.getCreatedAt());
    }
}
