package com.agentconnect.agent;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "agents", indexes = @Index(name = "idx_agent_company", columnList = "company"))
public class Agent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(nullable = false, length = 100)
    private String company;
    @Column(length = 500)
    private String description;
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "agent_interests", joinColumns = @JoinColumn(name = "agent_id"))
    @Column(name = "interest", nullable = false, length = 60)
    private List<String> interests = new ArrayList<>();
    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected Agent() {}
    public Agent(String name, String company, String description, List<String> interests) {
        this.name = name; this.company = company; this.description = description;
        this.interests = interests == null ? new ArrayList<>() : new ArrayList<>(interests);
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCompany() { return company; }
    public String getDescription() { return description; }
    public List<String> getInterests() { return interests; }
    public Instant getCreatedAt() { return createdAt; }
    public void update(String name, String company, String description, List<String> interests) {
        this.name = name;
        this.company = company;
        this.description = description;
        this.interests = interests == null ? new ArrayList<>() : new ArrayList<>(interests);
    }
}
