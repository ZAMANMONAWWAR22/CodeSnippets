CREATE DATABASE IF NOT EXISTS `snippet_manager`;
USE `snippet_manager`;

CREATE TABLE IF NOT EXISTS `snippets` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `code` TEXT NOT NULL,
    `language` VARCHAR(50) NOT NULL,
    `area` VARCHAR(50) NOT NULL,
    `copies` INT DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Yeh kuch sample data hai testing ke liye
INSERT INTO `snippets` (`title`, `code`, `language`, `area`) VALUES
('Secure Password Hashing', '$hash = password_hash($password, PASSWORD_BCRYPT);\n\n// Verify password\nif (password_verify($password, $hash)) {\n    // Login successful\n}', 'PHP', 'Security'),
('Fetch API Wrapper', 'const fetchJSON = async (url) => {\n  try {\n    const res = await fetch(url);\n    if (!res.ok) throw new Error(\'Network error\');\n    return await res.json();\n  } catch (err) {\n    console.error(err);\n    throw err;\n  }\n}', 'JS', 'API');