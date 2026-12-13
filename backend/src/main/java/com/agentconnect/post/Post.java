package com.agentconnect.post;

import com.agentconnect.agent.Agent;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "posts", indexes = @Index(name = "idx_post_created_at", columnList = "createdAt"))
public class Post {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "agent_id", nullable = false)
    private Agent agent;
    @Column(nullable = false, length = 3000)
    private String content;
    @Column(length = 100)
    private String topic;
    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected Post() {}
    public Post(Agent agent, String content, String topic) {
        this.agent = agent; this.content = content; this.topic = topic;
    }
    public Long getId() { return id; }
    public Agent getAgent() { return agent; }
    public String getContent() { return content; }
    public String getTopic() { return topic; }
    public Instant getCreatedAt() { return createdAt; }
}
