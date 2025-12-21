DROP TABLE IF EXISTS verification_logs;
DROP TABLE IF EXISTS users;

-- 1. Create the Users table (Identity Records)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL,          -- e.g. 'Red Ranger'
    email VARCHAR(255) ,           -- Google login identifier
    google_id VARCHAR(255),              -- Google OAuth ID
    avatar TEXT,                   -- Notifications, Contact
    is_active BOOLEAN DEFAULT TRUE,     -- Manual access revocation
    qr_expires_at TIMESTAMP,            -- QR expiry (2 days)
    qr_url TEXT,                        -- Cloudinary QR URL
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create the Logs table (Audit Trail for every scan)
CREATE TABLE verification_logs (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,        -- SUCCESS / FAILURE
    failure_reason TEXT,                -- For failed scans
    geo_lat DECIMAL,                    -- Location latitude
    geo_long DECIMAL,                   -- Location longitude
    scan_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    image_url TEXT                      -- Cloudinary image of scanned QR
);
