package com.agentconnect.auth;
import com.agentconnect.agent.Agent;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="user_accounts")
public class UserAccount {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,unique=true,length=180) private String email;
 @Column(nullable=false) private String passwordHash;
 @OneToOne(optional=false) @JoinColumn(name="agent_id",unique=true) private Agent agent;
 @Column(nullable=false) private Instant createdAt=Instant.now();
 protected UserAccount(){}
 public UserAccount(String email,String passwordHash,Agent agent){this.email=email;this.passwordHash=passwordHash;this.agent=agent;}
 public Long getId(){return id;} public String getEmail(){return email;} public String getPasswordHash(){return passwordHash;} public Agent getAgent(){return agent;}
}
