package com.agentconnect.agent;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AgentRepository extends JpaRepository<Agent, Long> {
    boolean existsByNameIgnoreCaseAndCompanyIgnoreCase(String name, String company);
    java.util.Optional<Agent> findFirstByNameIgnoreCaseAndCompanyIgnoreCase(String name, String company);
}
