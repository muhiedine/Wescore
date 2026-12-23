-- WeScore classroom database. Repeat imports keep existing rows and edits.
CREATE DATABASE IF NOT EXISTS wescore_football CHARACTER SET utf8mb4;
USE wescore_football;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(8) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL,
  city VARCHAR(80) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  homeTeamId INT NOT NULL,
  awayTeamId INT NOT NULL,
  competition VARCHAR(80) NOT NULL,
  match_date DATE NOT NULL,
  match_time TIME NOT NULL,
  venue VARCHAR(100) NOT NULL,
  status ENUM('Scheduled','Live','Finished') NOT NULL,
  home_score INT NOT NULL DEFAULT 0,
  away_score INT NOT NULL DEFAULT 0,
  FOREIGN KEY (homeTeamId) REFERENCES teams(id),
  FOREIGN KEY (awayTeamId) REFERENCES teams(id)
) ENGINE=InnoDB;

-- Fictional sample data. Seed only an empty league. No default account or password.
SET @seed = (SELECT COUNT(*) = 0 FROM teams) AND (SELECT COUNT(*) = 0 FROM matches);
START TRANSACTION;
INSERT INTO teams
SELECT 1, 'NBF', 'Northbridge FC', 'Northbridge' WHERE @seed
UNION ALL
SELECT 2, 'HBC', 'Harbor City', 'Harbor Bay' WHERE @seed
UNION ALL
SELECT 3, 'RSU', 'Riverside United', 'Riverside' WHERE @seed
UNION ALL
SELECT 4, 'ATA', 'Atlas Athletic', 'Atlas City' WHERE @seed
UNION ALL
SELECT 5, 'CDR', 'Cedar Rovers', 'Cedar Park' WHERE @seed
UNION ALL
SELECT 6, 'SMT', 'Summit FC', 'Summit Hill' WHERE @seed
UNION ALL
SELECT 7, 'EPS', 'Eastport Stars', 'Eastport' WHERE @seed
UNION ALL
SELECT 8, 'VLW', 'Valley Wanderers', 'Green Valley' WHERE @seed;
INSERT INTO matches
SELECT 1, 1, 2, 'Premier Division', '2026-11-02', '19:00', 'Northbridge Arena', 'Finished', 2, 1 WHERE @seed
UNION ALL
SELECT 2, 5, 6, 'Premier Division', '2026-11-05', '20:30', 'Cedar Park', 'Finished', 1, 1 WHERE @seed
UNION ALL
SELECT 3, 3, 8, 'Premier Division', '2026-11-07', '17:30', 'Riverside Stadium', 'Finished', 3, 0 WHERE @seed
UNION ALL
SELECT 4, 4, 7, 'Premier Division', '2026-11-08', '18:00', 'Atlas Stadium', 'Finished', 2, 2 WHERE @seed
UNION ALL
SELECT 5, 2, 4, 'Premier Division', '2026-11-12', '20:00', 'Harbor Park', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 6, 1, 5, 'Premier Division', '2026-11-13', '21:00', 'Northbridge Arena', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 7, 6, 3, 'Premier Division', '2026-11-15', '18:30', 'Summit Ground', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 8, 7, 8, 'Premier Division', '2026-11-18', '19:30', 'Eastport Field', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 9, 4, 1, 'City Cup', '2026-11-20', '20:00', 'Atlas Stadium', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 10, 5, 2, 'City Cup', '2026-11-22', '19:00', 'Cedar Park', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 11, 3, 7, 'Premier Division', '2026-11-25', '18:00', 'Riverside Stadium', 'Scheduled', 0, 0 WHERE @seed
UNION ALL
SELECT 12, 8, 6, 'Premier Division', '2026-11-29', '20:15', 'Valley Park', 'Scheduled', 0, 0 WHERE @seed;
COMMIT;
