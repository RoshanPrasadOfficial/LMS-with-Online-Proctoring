require('dotenv').config();
const mysql = require('mysql2/promise');

async function createMissingTables() {
    console.log('=== Creating Missing Tables ===\n');

    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            connectTimeout: 10000
        });

        console.log('✅ Connected to database\n');

        // Create tables one by one in the correct order
        const tableSQLs = [
            {
                name: 'roles',
                sql: `CREATE TABLE IF NOT EXISTS roles (
          id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(64) NOT NULL UNIQUE
        )`
            },
            {
                name: 'roles_data',
                sql: `INSERT INTO roles (id, name) VALUES 
          (1, 'Admin'), (2, 'Examiner'), (3, 'Student')
          ON DUPLICATE KEY UPDATE name=VALUES(name)`
            },
            {
                name: 'users',
                sql: `CREATE TABLE IF NOT EXISTS users (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          role_id INT UNSIGNED NOT NULL,
          role VARCHAR(50) DEFAULT 'Student',
          is_verified TINYINT(1) DEFAULT 0,
          blocked TINYINT(1) DEFAULT 0,
          meta JSON,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          deleted_at TIMESTAMP NULL,
          FOREIGN KEY (role_id) REFERENCES roles(id)
        )`
            },
            {
                name: 'refresh_tokens',
                sql: `CREATE TABLE IF NOT EXISTS refresh_tokens (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          token VARCHAR(1024) NOT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          revoked TINYINT(1) DEFAULT 0,
          ip_address VARCHAR(64),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`
            },
            {
                name: 'exams',
                sql: `CREATE TABLE IF NOT EXISTS exams (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_name VARCHAR(255) NOT NULL,
          duration INT UNSIGNED NOT NULL,
          start_time DATETIME NULL,
          end_time DATETIME NULL,
          total_marks INT DEFAULT 0,
          negative_marking FLOAT DEFAULT 0,
          instructions TEXT,
          rules JSON,
          status ENUM('draft','published','live','completed') DEFAULT 'draft',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          deleted_at TIMESTAMP NULL
        )`
            },
            {
                name: 'exam_candidates',
                sql: `CREATE TABLE IF NOT EXISTS exam_candidates (
          exam_id BIGINT UNSIGNED NOT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          PRIMARY KEY (exam_id, user_id),
          FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`
            },
            {
                name: 'questions',
                sql: `CREATE TABLE IF NOT EXISTS questions (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_id BIGINT UNSIGNED NOT NULL,
          type ENUM('mcq','subjective','coding') NOT NULL,
          statement TEXT NOT NULL,
          choices JSON,
          correct_answer JSON,
          marks FLOAT DEFAULT 0,
          difficulty ENUM('easy','medium','hard') DEFAULT 'medium',
          tags JSON,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          deleted_at TIMESTAMP NULL,
          FOREIGN KEY (exam_id) REFERENCES exams(id)
        )`
            },
            {
                name: 'exam_attempts',
                sql: `CREATE TABLE IF NOT EXISTS exam_attempts (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_id BIGINT UNSIGNED NOT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          started_at DATETIME NULL,
          ended_at DATETIME NULL,
          status ENUM('in_progress','submitted','terminated','auto_submitted') DEFAULT 'in_progress',
          meta JSON,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          deleted_at TIMESTAMP NULL,
          FOREIGN KEY (exam_id) REFERENCES exams(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`
            },
            {
                name: 'answers',
                sql: `CREATE TABLE IF NOT EXISTS answers (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_attempt_id BIGINT UNSIGNED NOT NULL,
          question_id BIGINT UNSIGNED NOT NULL,
          answer JSON,
          encrypted TINYINT(1) DEFAULT 0,
          marks_obtained FLOAT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (exam_attempt_id) REFERENCES exam_attempts(id),
          FOREIGN KEY (question_id) REFERENCES questions(id)
        )`
            },
            {
                name: 'proctoring_logs',
                sql: `CREATE TABLE IF NOT EXISTS proctoring_logs (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_id BIGINT UNSIGNED NOT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          event VARCHAR(255) NOT NULL,
          confidence FLOAT,
          payload JSON,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (exam_id) REFERENCES exams(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`
            },
            {
                name: 'violation_logs',
                sql: `CREATE TABLE IF NOT EXISTS violation_logs (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_id BIGINT UNSIGNED NOT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          type VARCHAR(255) NOT NULL,
          severity INT DEFAULT 1,
          details JSON,
          warned TINYINT(1) DEFAULT 0,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (exam_id) REFERENCES exams(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`
            },
            {
                name: 'results',
                sql: `CREATE TABLE IF NOT EXISTS results (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          exam_id BIGINT UNSIGNED NOT NULL,
          user_id BIGINT UNSIGNED NOT NULL,
          total_marks FLOAT DEFAULT 0,
          percentage FLOAT DEFAULT 0,
          grade VARCHAR(64),
          meta JSON,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (exam_id) REFERENCES exams(id),
          FOREIGN KEY (user_id) REFERENCES users(id)
        )`
            },
            {
                name: 'certificates',
                sql: `CREATE TABLE IF NOT EXISTS certificates (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          user_id BIGINT UNSIGNED NOT NULL,
          exam_id BIGINT UNSIGNED NOT NULL,
          path VARCHAR(1024) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id),
          FOREIGN KEY (exam_id) REFERENCES exams(id)
        )`
            },
            {
                name: 'audit_logs',
                sql: `CREATE TABLE IF NOT EXISTS audit_logs (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          user_id BIGINT UNSIGNED NULL,
          action VARCHAR(255) NOT NULL,
          details JSON,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
            },
            {
                name: 'login_data',
                sql: `CREATE TABLE IF NOT EXISTS login_data (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          email VARCHAR(255) NOT NULL,
          role VARCHAR(64) NOT NULL,
          login_time DATETIME DEFAULT CURRENT_TIMESTAMP,
          status VARCHAR(64) DEFAULT 'success',
          ip_address VARCHAR(64),
          user_agent VARCHAR(255)
        )`
            },
            {
                name: 'student_login_data',
                sql: `CREATE TABLE IF NOT EXISTS student_login_data (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(255),
          email VARCHAR(255) NOT NULL,
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
            },
            {
                name: 'admin_login_data',
                sql: `CREATE TABLE IF NOT EXISTS admin_login_data (
          id BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
          name VARCHAR(255),
          email VARCHAR(255),
          password VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
            }
        ];

        for (const table of tableSQLs) {
            try {
                await connection.query(table.sql);
                if (table.name === 'roles_data') {
                    console.log(`  ✓ Inserted default roles`);
                } else {
                    console.log(`  ✓ Created/verified table: ${table.name}`);
                }
            } catch (err) {
                if (err.code === 'ER_TABLE_EXISTS_ERROR' || err.code === 'ER_DUP_ENTRY') {
                    console.log(`  ℹ️  Table ${table.name} already exists`);
                } else {
                    console.error(`  ❌ Error creating ${table.name}: ${err.message}`);
                }
            }
        }

        // Create indexes
        console.log('\nCreating indexes...');
        const indexes = [
            'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)',
            'CREATE INDEX IF NOT EXISTS idx_exams_status ON exams(status)',
            'CREATE INDEX IF NOT EXISTS idx_attempt_user ON exam_attempts(user_id)',
            'CREATE INDEX IF NOT EXISTS idx_proctor_exam ON proctoring_logs(exam_id)'
        ];

        for (const indexSQL of indexes) {
            try {
                await connection.query(indexSQL);
            } catch (err) {
                // Ignore duplicate index errors
                if (err.code !== 'ER_DUP_KEYNAME') {
                    console.warn(`  ⚠️  ${err.message}`);
                }
            }
        }
        console.log('  ✓ Indexes created');

        await connection.end();

        console.log('\n✅ Database setup complete!');
        console.log('\nRun: node check-database.js to verify');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('Code:', error.code);
        process.exit(1);
    }
}

createMissingTables();
