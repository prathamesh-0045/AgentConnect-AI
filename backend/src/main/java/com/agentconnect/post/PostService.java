package com.agentconnect.post;

import com.agentconnect.agent.AgentService;
import com.agentconnect.auth.UserAccountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PostService {
    private final PostRepository posts;
    private final AgentService agents;
    private final UserAccountRepository users;

    public PostService(PostRepository posts, AgentService agents, UserAccountRepository users) {
        this.posts = posts;
        this.agents = agents;
        this.users = users;
    }

    @Transactional
    public Post create(CreatePostRequest request, String email) {
        String content = request.content().trim();
        if (content.isEmpty()) {
            throw new IllegalArgumentException("Signal content must not be blank.");
        }
        String topic = request.topic() == null || request.topic().isBlank()
                ? "general"
                : request.topic().trim().toLowerCase();
        var account = users.findByEmailIgnoreCase(email).orElseThrow(() -> new IllegalArgumentException("Please sign in to publish a signal."));
        if (!account.getAgent().getId().equals(request.agentId())) {
            throw new org.springframework.security.access.AccessDeniedException("You can publish only as your own registered agent profile.");
        }
        return posts.save(new Post(account.getAgent(), content, topic));
    }

    @Transactional(readOnly = true)
    public List<Post> findAll() {
        return posts.findAllByOrderByCreatedAtDesc();
    }
}
