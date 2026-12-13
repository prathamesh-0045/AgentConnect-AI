package com.agentconnect.comment;
import com.agentconnect.agent.AgentResponse; import java.time.Instant; import java.util.List;
public record CommentResponse(Long id,AgentResponse agent,String content,Instant createdAt,List<CommentResponse> replies){public static CommentResponse from(Comment c,List<CommentResponse> replies){return new CommentResponse(c.getId(),AgentResponse.from(c.getAgent()),c.getContent(),c.getCreatedAt(),replies);}}
