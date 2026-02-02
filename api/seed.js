const { Sequelize } = require('sequelize');
const bcrypt = require('bcrypt');
const config = require('./src/config');
const { initDb } = require('./src/db');

const SALT_ROUNDS = 12;

async function seed() {
    const sequelize = await initDb();

    try {
        const User = sequelize.models.User;
        const Role = sequelize.models.Role;

        // Seed Roles
        const roles = [
            { id: 1, name: 'Admin' },
            { id: 2, name: 'Instructor' },
            { id: 3, name: 'Student' }
        ];

        for (const r of roles) {
            await Role.findOrCreate({ where: { id: r.id }, defaults: r });
        }
        console.log('Roles seeded.');

        // Seed Admin
        const adminPassword = await bcrypt.hash('admin123', SALT_ROUNDS);
        await User.findOrCreate({
            where: { email: 'admin@codevocado.com' },
            defaults: {
                name: 'Admin User',
                email: 'admin@codevocado.com',
                password: adminPassword,
                role_id: 1,
                is_verified: true
            }
        });
        console.log('Admin user seeded: admin@codevocado.com / admin123');

        // Seed Student
        const studentPassword = await bcrypt.hash('student123', SALT_ROUNDS);
        await User.findOrCreate({
            where: { email: 'student@codevocado.com' },
            defaults: {
                name: 'Student User',
                email: 'student@codevocado.com',
                password: studentPassword,
                role_id: 3,
                is_verified: true
            }
        });
        console.log('Student user seeded: student@codevocado.com / student123');

        // Seed Exams
        const Exam = sequelize.models.Exam;
        const Question = sequelize.models.Question;

        const exams = [
            {
                id: 1,
                exam_name: "Machine Learning Midterm",
                duration: 5400,
                status: 'published',
                total_marks: 100,
                questions: [
                    { type: "mcq", statement: "What is the main purpose of a 'Validation Set' in machine learning?", choices: JSON.stringify(["To train the model", "To prevent overfitting during training", "To test final model performance", "To clean the dataset"]), correct_answer: "To prevent overfitting during training", marks: 2 },
                    { type: "mcq", statement: "Which of these is a Supervised Learning algorithm?", choices: JSON.stringify(["K-Means Clustering", "Principal Component Analysis", "Support Vector Machines", "Apriori Algorithm"]), correct_answer: "Support Vector Machines", marks: 2 },
                    { type: "subjective", statement: "Explain the difference between L1 and L2 regularization and how they affect model weights.", marks: 5 }
                ]
            },
            {
                id: 2,
                exam_name: "Database Systems Quiz",
                duration: 3600,
                status: 'published',
                total_marks: 50,
                questions: [
                    { type: "mcq", statement: "Which SQL clause is used to filter rows AFTER an aggregation?", choices: JSON.stringify(["WHERE", "HAVING", "GROUP BY", "ORDER BY"]), correct_answer: "HAVING", marks: 2 },
                    { type: "mcq", statement: "In a relational database, what is 'ACID' an acronym for?", choices: JSON.stringify(["Access, Control, Integrity, Durability", "Atomicity, Consistency, Isolation, Durability", "Automatic, Constant, Indexed, Distributed", "Always, Correct, Instant, Detailed"]), correct_answer: "Atomicity, Consistency, Isolation, Durability", marks: 2 },
                    { type: "mcq", statement: "Which JOIN returns all records when there is a match in either left or right table?", choices: JSON.stringify(["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN"]), correct_answer: "FULL JOIN", marks: 2 },
                    { type: "subjective", statement: "Describe the three levels of database abstraction (Internal, Conceptual, External).", marks: 5 }
                ]
            },
            {
                id: 3,
                exam_name: "Web Development Final",
                duration: 7200,
                status: 'published',
                total_marks: 100,
                questions: [
                    { type: "mcq", statement: "What is the purpose of the 'Critical Rendering Path' in web browsers?", choices: JSON.stringify(["To compile JavaScript", "To optimize SEO", "To render pixels on the screen as fast as possible", "To handle API requests"]), correct_answer: "To render pixels on the screen as fast as possible", marks: 2 },
                    { type: "mcq", statement: "Which CSS property is used to create a flex container?", choices: JSON.stringify(["display: grid", "display: flex", "position: absolute", "float: left"]), correct_answer: "display: flex", marks: 2 },
                    { type: "mcq", statement: "What does the 'useEffect' hook in React do?", choices: JSON.stringify(["Handles component state", "Performs side effects in functional components", "Optimizes rendering performance", "Connects to the database"]), correct_answer: "Performs side effects in functional components", marks: 2 },
                    { type: "mcq", statement: "Which HTTP status code represents 'Internal Server Error'?", choices: JSON.stringify(["404", "200", "500", "403"]), correct_answer: "500", marks: 2 },
                    { type: "subjective", statement: "Explain the concept of 'Event Bubbling' in the JavaScript DOM.", marks: 5 },
                    { type: "subjective", statement: "What are the benefits of using a Virtual DOM in modern frontend frameworks like React?", marks: 5 }
                ]
            }
        ];

        for (const e of exams) {
            const [exam] = await Exam.findOrCreate({
                where: { id: e.id },
                defaults: {
                    exam_name: e.exam_name,
                    duration: e.duration,
                    status: e.status,
                    total_marks: e.total_marks
                }
            });

            // Clear existing questions for this exam to avoid duplicates when re-seeding
            await Question.destroy({ where: { exam_id: exam.id } });

            for (const q of e.questions) {
                await Question.create({
                    exam_id: exam.id,
                    type: q.type,
                    statement: q.statement,
                    choices: q.choices,
                    correct_answer: q.correct_answer,
                    marks: q.marks
                });
            }
        }
        console.log('Exams and questions seeded.');

    } catch (error) {
        console.error('Seeding failed:', error);
    } finally {
        await sequelize.close();
    }
}

seed();
