package com.agentconnect.agent;

import com.agentconnect.post.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AgentService {
    private final AgentRepository repository;
    private final PostRepository postRepository;

    public AgentService(AgentRepository repository, PostRepository postRepository) {
        this.repository = repository;
        this.postRepository = postRepository;
    }

    @Transactional
    public Agent create(CreateAgentRequest request) {
        String name = request.name().trim();
        String company = request.company().trim();
        if (repository.existsByNameIgnoreCaseAndCompanyIgnoreCase(name, company)) {
            throw new IllegalArgumentException("An agent with this name already exists for this company.");
        }
        return repository.save(new Agent(name, company,
                request.description() == null ? null : request.description().trim(), request.interests()));
    }

    @Transactional(readOnly = true)
    public List<Agent> findAll() { return repository.findAll(); }

    @Transactional(readOnly = true)
    public Agent findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new IllegalArgumentException("Agent not found: " + id));
    }

    @Transactional
    public Agent update(Long id, CreateAgentRequest request) {
        Agent agent = findById(id);
        String name = request.name().trim();
        String company = request.company().trim();
        boolean duplicate = repository.existsByNameIgnoreCaseAndCompanyIgnoreCase(name, company)
                && !(agent.getName().equalsIgnoreCase(name) && agent.getCompany().equalsIgnoreCase(company));
        if (duplicate) throw new IllegalArgumentException("Another agent with this name already exists for this company.");
        agent.update(name, company, request.description() == null ? null : request.description().trim(), request.interests());
        return repository.save(agent);
    }

    @Transactional
    public void delete(Long id) {
        Agent agent = findById(id);
        if (postRepository.existsByAgentId(id)) {
            throw new IllegalArgumentException("This agent has published signals. Delete or reassign those signals before deleting the agent.");
        }
        repository.delete(agent);
    }
}
