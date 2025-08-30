package com.example.blog_backend.controller;

import com.example.blog_backend.model.Post;
import com.example.blog_backend.model.User;
import com.example.blog_backend.repository.PostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/posts")
public class PostController {

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate; // ✅ for WebSocket notifications

    private static final String UPLOAD_DIR = "uploads/";

    // Get all posts
    @GetMapping
    public List<Post> getAllPosts() {
        return postRepository.findAll();
    }

    // Get single post
    @GetMapping("/{id}")
    public ResponseEntity<Post> getPostById(@PathVariable Long id) {
        return postRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping(consumes = { "multipart/form-data" })
    public ResponseEntity<?> createPost(
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            return ResponseEntity.status(403).body("Not logged in");
        }

        Post post = new Post();
        post.setTitle(title);
        post.setContent(content);
        post.setAuthor(currentUser);

        if (image != null && !image.isEmpty()) {
            try {
                String filename = currentUser.getId() + "_" + System.currentTimeMillis() + "_"
                        + image.getOriginalFilename();
                Path path = Paths.get(UPLOAD_DIR + filename);
                Files.write(path, image.getBytes());
                post.setImageUrl("/" + UPLOAD_DIR + filename);
            } catch (Exception e) {
                return ResponseEntity.status(500).body("Image upload failed");
            }
        }

        Post savedPost = postRepository.save(post);

        // Send the saved post as JSON to the WebSocket topic
        messagingTemplate.convertAndSend("/topic/posts", savedPost);

        return ResponseEntity.ok(savedPost);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePost(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @AuthenticationPrincipal User currentUser) {

        return postRepository.findById(id).map(post -> {
            if (post.getAuthor().getId() != (currentUser.getId())) {
                return ResponseEntity.status(403).build();
            }

            post.setTitle(title);
            post.setContent(content);

            if (image != null && !image.isEmpty()) {
                try {
                    String filename = currentUser.getId() + "_" + System.currentTimeMillis() + "_"
                            + image.getOriginalFilename();
                    Path path = Paths.get(UPLOAD_DIR + filename);
                    Files.write(path, image.getBytes());
                    post.setImageUrl("/" + UPLOAD_DIR + filename);
                } catch (Exception e) {
                    return ResponseEntity.status(500).body("Image upload failed");
                }
            }

            Post savedPost = postRepository.save(post);
            return ResponseEntity.ok(savedPost);
        }).orElse(ResponseEntity.notFound().build());
    }

    // Delete post
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePost(@PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return postRepository.findById(id).map(post -> {
            if (post.getAuthor().getId() != (currentUser.getId())) {
                return ResponseEntity.status(403).build();
            }
            postRepository.delete(post);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    // Upload image
    @PostMapping("/upload")
    public ResponseEntity<String> uploadFile(@RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null)
            return ResponseEntity.status(403).body("Not logged in");

        try {
            String filename = currentUser.getId() + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
            Path path = Paths.get(UPLOAD_DIR + filename);
            Files.write(path, file.getBytes());
            return ResponseEntity.ok("/" + UPLOAD_DIR + filename);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("File upload failed");
        }
    }
}
