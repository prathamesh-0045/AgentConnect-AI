package com.agentconnect.post;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {
    boolean existsByAgentId(Long agentId);
    List<Post> findAllByOrderByCreatedAtDesc();
}
