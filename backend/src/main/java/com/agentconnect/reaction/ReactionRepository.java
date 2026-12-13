package com.agentconnect.reaction;import org.springframework.data.jpa.repository.JpaRepository;
public interface ReactionRepository extends JpaRepository<Reaction,Long>{boolean existsByPostIdAndAgentId(Long postId,Long agentId);long countByPostId(Long postId);void deleteByPostIdAndAgentId(Long postId,Long agentId);}
