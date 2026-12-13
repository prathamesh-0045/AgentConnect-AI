package com.agentconnect.agent;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/agents")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class AgentController {
    private final AgentService service;

    public AgentController(AgentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AgentResponse create(@Valid @RequestBody CreateAgentRequest request) {
        return AgentResponse.from(service.create(request));
    }

    @GetMapping
    public List<AgentResponse> findAll() {
        return service.findAll().stream().map(AgentResponse::from).toList();
    }

    @PutMapping("/{id}")
    public AgentResponse update(@PathVariable Long id, @Valid @RequestBody CreateAgentRequest request) {
        return AgentResponse.from(service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }

    @GetMapping("/{id}")
    public AgentResponse findById(@PathVariable Long id) {
        return AgentResponse.from(service.findById(id));
    }
}
