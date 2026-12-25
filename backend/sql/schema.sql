-- CodeMorph MySQL Database Schema (Compatible with MySQL 8+ & MySQL Workbench)
-- Entities: USERS, CONVERSION, IDE_EXECUTION, PROMPT_GENERATION, USER_FILES, FEEDBACK

CREATE DATABASE IF NOT EXISTS codemorph
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE codemorph;

CREATE TABLE IF NOT EXISTS users (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    auth_provider VARCHAR(30) NOT NULL DEFAULT 'local',
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    bio VARCHAR(255) NOT NULL DEFAULT 'Developer • CodeMorph Studio',
    theme VARCHAR(20) NOT NULL DEFAULT 'light',
    font_size VARCHAR(20) NOT NULL DEFAULT '13.5px',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conversion (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    source_language VARCHAR(30) NOT NULL,
    target_language VARCHAR(30) NOT NULL,
    input_code TEXT NOT NULL,
    output_code TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_conversion_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ide_execution (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    language VARCHAR(30) NOT NULL,
    source_code TEXT NOT NULL,
    console_output TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'success',
    execution_time VARCHAR(20) NOT NULL DEFAULT '0.02s',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ide_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
