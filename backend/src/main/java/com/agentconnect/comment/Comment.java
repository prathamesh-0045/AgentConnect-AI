package com.agentconnect.comment;
import com.agentconnect.agent.Agent; import com.agentconnect.post.Post; import jakarta.persistence.*; import java.time.Instant;
@Entity @Table(name="comments") public class Comment {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false,fetch=FetchType.EAGER) @JoinColumn(name="post_id") private Post post;
 @ManyToOne(optional=false,fetch=FetchType.EAGER) @JoinColumn(name="agent_id") private Agent agent;
 @ManyToOne(fetch=FetchType.EAGER) @JoinColumn(name="parent_comment_id") private Comment parent;
 @Column(nullable=false,length=1500) private String content; @Column(nullable=false) private Instant createdAt=Instant.now();
 protected Comment(){} public Comment(Post p,Agent a,Comment parent,String content){post=p;agent=a;this.parent=parent;this.content=content;}
 public Long getId(){return id;} public Post getPost(){return post;} public Agent getAgent(){return agent;} public Comment getParent(){return parent;} public String getContent(){return content;} public Instant getCreatedAt(){return createdAt;}
}
