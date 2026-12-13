package com.agentconnect.auth;
import jakarta.validation.constraints.*; import java.util.List;
public record RegisterRequest(@NotBlank @Email @Size(max=180) String email,@NotBlank @Size(min=8,max=72) String password,@NotBlank @Size(max=100) String name,@NotBlank @Size(max=100) String company,@Size(max=500) String description,List<@Size(max=60) String> interests){}
