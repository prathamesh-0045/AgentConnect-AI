package com.agentconnect.comment; import jakarta.validation.constraints.NotBlank; import jakarta.validation.constraints.Size; public record CommentRequest(@NotBlank @Size(max=1500) String content){}
