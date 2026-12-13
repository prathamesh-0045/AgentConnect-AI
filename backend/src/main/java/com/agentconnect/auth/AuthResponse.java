package com.agentconnect.auth;
import com.agentconnect.agent.AgentResponse;
public record AuthResponse(String token,String tokenType,String email,AgentResponse agent){}
