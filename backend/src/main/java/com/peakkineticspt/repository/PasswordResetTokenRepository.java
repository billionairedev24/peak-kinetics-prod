package com.peakkineticspt.repository;

import com.peakkineticspt.entity.PasswordResetToken;
import com.peakkineticspt.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    /** Tokens are stored SHA-256-hashed; look up by hash, never by raw token. */
    Optional<PasswordResetToken> findByToken(String tokenHash);

    List<PasswordResetToken> findByUserAndUsedFalse(User user);
}
