package com.example.blog_backend.controller;

import com.example.blog_backend.model.Comment;
import com.example.blog_backend.model.Post;
import com.example.blog_backend.model.User;
import com.example.blog_backend.repository.CommentRepository;
import com.example.blog_backend.repository.PostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@RestController
@RequestMapping("/comments")
public class CommentController {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PostRepository postRepository;

    // Get comments for a post
    @GetMapping("/post/{postId}")
    public List<Comment> getComments(@PathVariable Long postId) {
        return postRepository.findById(postId)
                .map(Post::getComments)
                .orElse(List.of());
    }

    // Add comment
    @PostMapping("/post/{postId}")
    public ResponseEntity<Comment> addComment(@PathVariable Long postId,
                                              @RequestBody Comment comment,
                                              @AuthenticationPrincipal User currentUser) {
        return postRepository.findById(postId).map(post -> {
            comment.setPost(post);
            comment.setAuthor(currentUser);
            comment.setCreatedAt(LocalDateTime.now());
            comment.setUpdatedAt(LocalDateTime.now());
            Comment saved = commentRepository.save(comment);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    // Edit comment
    @PutMapping("/{id}")
    public ResponseEntity<? extends Object> editComment(@PathVariable Long id,
                                               @RequestBody Comment updatedComment,
                                               @AuthenticationPrincipal User currentUser) {
        return commentRepository.findById(id).map(comment -> {
            if (!Objects.equals(currentUser.getId(), comment.getAuthor().getId())) {
                return ResponseEntity.status(403).build();
            }
            comment.setContent(updatedComment.getContent());
            comment.setUpdatedAt(LocalDateTime.now());
            Comment saved = commentRepository.save(comment);
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    // Delete comment
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id,
                                           @AuthenticationPrincipal User currentUser) {
        return commentRepository.findById(id).map(comment -> {
            if (!Objects.equals(currentUser.getId(), comment.getAuthor().getId())) {
                return ResponseEntity.status(403).build();
            }
            commentRepository.delete(comment);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
