CREATE TABLE IF NOT EXISTS contact_enquiries (
    id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    lead_status ENUM('new','contacted','qualified','closed') NOT NULL DEFAULT 'new',
    name TEXT, email TEXT, phone_number TEXT, help_needed TEXT, investment TEXT,
    brand_name TEXT, brand_description MEDIUMTEXT, brand_link TEXT, message MEDIUMTEXT,
    submission_key CHAR(36) CHARACTER SET ascii COLLATE ascii_bin UNIQUE,
    INDEX idx_created (created_at, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS enquiry_rate_limits (
    bucket CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
    window_id BIGINT UNSIGNED NOT NULL,
    hits INT UNSIGNED NOT NULL,
    INDEX idx_window (window_id)
) ENGINE=InnoDB;
