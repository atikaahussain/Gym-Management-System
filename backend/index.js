require('dotenv').config(); // Load environment variables
const express = require('express'); 
const sql = require('mssql'); 
const cors = require('cors'); 
const multer = require('multer');
const upload = multer();

const app = express(); 
app.use(cors());  
app.use(express.urlencoded({ extended: true })); // For form-data & x-www-form-urlencoded
app.use(express.json());

// SQL Server Configuration using environment variables
const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        trustServerCertificate: true,
        trustedConnection: false,
        enableArithAbort: true,
        instancename: process.env.DB_INSTANCE
    },
    port: parseInt(process.env.DB_PORT, 10)
};

// Connect to database
let pool;
sql.connect(dbConfig)
    .then(p => {
        pool = p;
        console.log('Connected to SQL Server');
    })
    .catch(err => console.error('Database connection failed:', err));

// Middleware to check database connection
const checkDbConnection = (req, res, next) => {
    if (!pool) {
        return res.status(500).json({ error: 'Database connection not established' });
    }
    next();
};

// Helper function to execute queries
const executeQuery = async (res, query, inputs = []) => {
    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.query(query);
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Helper function to execute stored procedures
const executeProcedure = async (res, procName, inputs = []) => {
    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.execute(procName);
        res.json({ message: 'Sign up successfull!!', output: result.recordset });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Root route for general GET request
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Gym Management System API' });
});

// Login endpoint for trainers, admins, and members
app.post('/api/login', checkDbConnection, async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    const query = `
        SELECT userId, fName, lName, email, userRole 
        FROM gymUser 
        WHERE email = @Email 
        AND password = @Password 
        AND userRole IN ('Trainer', 'Admin', 'Member');
    `;

    const inputs = [
        { name: 'Email', type: sql.VarChar(100), value: email },
        { name: 'Password', type: sql.VarChar(100), value: password }
    ];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.query(query);

        if (result.recordset.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const user = result.recordset[0];
        res.json({
            message: 'Login successful',
            user: {
                userId: user.userId,
                firstName: user.fName,
                lastName: user.lName,
                email: user.email,
                userRole: user.userRole
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Sign-up endpoint
app.post('/api/signup', checkDbConnection, async (req, res) => {
    const {
        firstName,
        lastName,
        email,
        password,
        dob,
        gender,
        userRole,
        membershipType,
        specialization,
        experience
    } = req.body;

    if (!firstName || !lastName || !email || !password || !dob || !userRole) {
        return res.status(400).json({ error: 'All required fields must be provided' });
    }

    const inputs = [
        { name: 'fname', type: sql.VarChar(100), value: firstName },
        { name: 'lname', type: sql.VarChar(100), value: lastName },
        { name: 'email', type: sql.VarChar(100), value: email },
        { name: 'password', type: sql.VarChar(100), value: password },
        { name: 'dateofbirth', type: sql.Date, value: dob },
        { name: 'gender', type: sql.VarChar(20), value: gender },
        { name: 'userrole', type: sql.VarChar(20), value: userRole },
        { name: 'membershiptype', type: sql.VarChar(10), value: membershipType || null },
        { name: 'specialization', type: sql.VarChar(100), value: specialization || null },
        { name: 'experienceyears', type: sql.Int, value: experience || null }
    ];

    try {
        await executeProcedure(res, 'registerUser', inputs);
    } catch (err) {
        console.error('Error signing up user:', err);
        res.status(500).json({ error: 'Failed to sign up user' });
    }
});

// Atika Queries
app.get('/api/active-inactive-members', checkDbConnection, async (req, res) => {
    const query = `
        SELECT membershipStatus, COUNT(*) AS member_count 
        FROM MembershipDetails m
        JOIN gymUser u ON m.userId = u.userId
        WHERE u.userRole = 'Member'
        GROUP BY m.membershipStatus;
    `;
    executeQuery(res, query);
});

app.get('/api/non-attendees-last-month', checkDbConnection, async (req, res) => {
    const query = `
        SELECT u.userId, u.fName, u.lName 
        FROM gymUser u
        JOIN MembershipDetails m ON u.userId = m.userId
        LEFT JOIN Class_Enrollment ce ON m.userId = ce.memberId
        LEFT JOIN Attendance a ON ce.enrollmentId = a.enrollmentId 
            AND DATEDIFF(MONTH, a.currDate, GETDATE()) = 1
        WHERE u.userRole = 'Member' 
            AND a.enrollmentId IS NULL;
    `;
    executeQuery(res, query);
});

app.get('/api/active-members', checkDbConnection, async (req, res) => {
    const query = `SELECT * FROM active_members;`;
    executeQuery(res, query);
});

app.get('/api/class-attendance-rate', checkDbConnection, async (req, res) => {
    const query = `
        SELECT ce.memberId, COUNT(*) AS TotalClasses,
            COUNT(CASE WHEN a.attendanceStatus = 'P' THEN 1 END) AS presentCount, 
            COUNT(CASE WHEN a.attendanceStatus = 'A' THEN 1 END) AS absentCount,
            (COUNT(CASE WHEN a.attendanceStatus = 'P' THEN 1 END) * 100.0) / COUNT(*) AS percent_rate
        FROM Class_Enrollment ce
        JOIN Attendance a ON ce.enrollmentId = a.enrollmentId
        GROUP BY ce.memberId;
    `;
    executeQuery(res, query);
});

app.get('/api/frequent-attendees', checkDbConnection, async (req, res) => {
    const query = `
        SELECT ce.memberId, u.fName, u.lName, COUNT(*) AS attendance_count 
        FROM Attendance a
        JOIN Class_Enrollment ce ON a.enrollmentId = ce.enrollmentId
        JOIN gymUser u ON ce.memberId = u.userId
        WHERE a.attendanceStatus = 'P'
            AND DATEDIFF(MONTH, a.currDate, GETDATE()) = 1
        GROUP BY ce.memberId, u.fName, u.lName
        HAVING COUNT(*) >= 10;
    `;
    executeQuery(res, query);
});

app.get('/api/regular-absentees', checkDbConnection, async (req, res) => {
    const query = `SELECT * FROM regular_absentees;`;
    executeQuery(res, query);
});

app.post('/api/register-user', checkDbConnection, async (req, res) => {
    const {
        fname, lname, email, password, dateofbirth, gender, userRole,
        specialization, experienceyears,  membershiptype, 
    } = req.body;
    const inputs = [
        { name: 'fname', type: sql.VarChar(100), value: fname },
        { name: 'lname', type: sql.VarChar(100), value: lname },
        { name: 'email', type: sql.VarChar(100), value: email },
        { name: 'password', type: sql.VarChar(100), value: password },
        { name: 'dateofbirth', type: sql.Date, value: dateofbirth },
        { name: 'gender', type: sql.VarChar(20), value: gender },
        { name: 'userrole', type: sql.VarChar(20), value: userRole },
        { name: 'specialization', type: sql.VarChar(100), value: specialization },
        { name: 'experienceyears', type: sql.Int, value: experienceyears },
        { name: 'membershiptype', type: sql.VarChar(10), value: membershiptype }
    ];
    executeProcedure(res, 'registerUser', inputs);
});

app.post('/api/mark-attendance', checkDbConnection, async (req, res) => {
    const { memberId, classId, attendanceStatus } = req.body;
    const inputs = [
        { name: 'memberId', type: sql.Int, value: memberId },
        { name: 'classId', type: sql.Int, value: classId },
        { name: 'attendanceStatus', type: sql.VarChar(2), value: attendanceStatus }
    ];
    executeProcedure(res, 'markAttendance', inputs);
});

// Rohail Queries
app.get('/api/trainers-classes', checkDbConnection, async (req, res) => {
    const query = `
        SELECT c.classId, c.className, u.fName AS FirstName, u.lName AS LastName
        FROM Class c
        JOIN gymUser u ON c.trainerId = u.userId
        WHERE u.userRole = 'Trainer';
    `;
    executeQuery(res, query);
});

app.get('/api/trainers-less-classes', checkDbConnection, async (req, res) => {
    const query = `
        SELECT u.userId AS TrainerID, u.fName AS FirstName, u.lName AS LastName, 
               COUNT(c.classId) AS AssignedClasses
        FROM gymUser u
        JOIN TrainerData td ON u.userId = td.userId
        LEFT JOIN Class c ON td.userId = c.trainerId
        WHERE u.userRole = 'Trainer'
        GROUP BY u.userId, u.fName, u.lName
        HAVING COUNT(c.classId) < 2;
    `;
    executeQuery(res, query);
});

app.post('/api/assign-trainer', checkDbConnection, async (req, res) => {
    const { trainerId, classId } = req.body;

    if (!trainerId || !classId) {
        return res.status(400).json({ error: 'Trainer ID and Class ID are required' });
    }

    const query = `
        UPDATE Class
        SET trainerId = @trainerId
        WHERE classId = @classId;
    `;
    const inputs = [
        { name: 'trainerId', type: sql.Int, value: trainerId },
        { name: 'classId', type: sql.Int, value: classId }
    ];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        await request.query(query);
        res.json({ message: 'Trainer assigned successfully' });
    } catch (err) {
        console.error('Error assigning trainer:', err);
        res.status(500).json({ error: 'Failed to assign trainer' });
    }
});

app.get('/api/underfilled-classes', checkDbConnection, async (req, res) => {
    const query = `SELECT * FROM UnderfilledClasses;`;
    executeQuery(res, query);
});

app.get('/api/members-no-workout', checkDbConnection, async (req, res) => {
    const query = `
        SELECT u.userId, u.fName, u.lName
        FROM gymUser u
        JOIN MembershipDetails m ON u.userId = m.userId
        LEFT JOIN WorkoutPlan wp ON u.userId = wp.memberId
        WHERE u.userRole = 'Member' AND wp.planId IS NULL;
    `;
    executeQuery(res, query);
});

app.get('/api/popular-workout-plans', checkDbConnection, async (req, res) => {
    const query = `
        SELECT wp.planId, wp.plan_name, COUNT(wp.memberId) AS AssignedMembers
        FROM WorkoutPlan wp
        JOIN gymUser u ON wp.memberId = u.userId
        WHERE u.userRole = 'Member'
        GROUP BY wp.planId, wp.plan_name
        ORDER BY COUNT(wp.memberId) DESC;
    `;
    executeQuery(res, query);
});

app.post('/api/assign-workout-plan', checkDbConnection, async (req, res) => {
    const { memberId, planName } = req.body;

    if (!memberId || !planName) {
        return res.status(400).json({ error: 'Member ID and Plan Name are required' });
    }

    const query = `
        INSERT INTO WorkoutPlan (memberId, plan_name, assigned_on)
        VALUES (@memberId, @planName, GETDATE());
    `;
    const inputs = [
        { name: 'memberId', type: sql.Int, value: memberId },
        { name: 'planName', type: sql.VarChar(100), value: planName }
    ];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        await request.query(query);
        res.json({ message: 'Workout plan assigned successfully' });
    } catch (err) {
        console.error('Error assigning workout plan:', err);
        res.status(500).json({ error: 'Failed to assign workout plan' });
    }
});

app.get('/api/workout-plans-by-trainer', checkDbConnection, async (req, res) => {
    const query = `
        SELECT wp.planId, wp.plan_name, wp.duration_weeks, wp.assigned_on, u.fName, u.lName
        FROM WorkoutPlan wp
        JOIN gymUser u ON wp.memberId = u.userId;
    `;
    executeQuery(res, query);
});

// API to fetch trainer info
app.get('/api/trainer-info', checkDbConnection, async (req, res) => {
    const trainerId = req.query.trainerId; // Pass trainerId as a query parameter
    const query = `
        SELECT fName + ' ' + lName AS name
        FROM gymUser
        WHERE userId = @trainerId AND userRole = 'Trainer';
    `;
    const inputs = [{ name: 'trainerId', type: sql.Int, value: trainerId }];
    executeQuery(res, query, inputs);
});

// API to fetch members in each class
app.get('/api/members-in-classes', checkDbConnection, async (req, res) => {
    const query = `
        SELECT c.classId, u.userId, u.fName, u.lName
        FROM Class_Enrollment ce
        JOIN gymUser u ON ce.memberId = u.userId
        JOIN Class c ON ce.classId = c.classId;
    `;
    executeQuery(res, query);
});

// Eshaal Queries
app.get('/api/revenue-by-membership', checkDbConnection, async (req, res) => {
    const query = `
        SELECT m.membershipType, SUM(p.amount) AS totalRevenue 
        FROM Payment p
        JOIN MembershipDetails m ON p.memberId = m.userId
        WHERE p.status = 'Completed' 
        GROUP BY m.membershipType;
    `;
    executeQuery(res, query);
});

app.get('/api/monthly-revenue', checkDbConnection, async (req, res) => {
    const query = `
        SELECT YEAR(p.paymentDate) AS Year, MONTH(p.paymentDate) AS Month, 
               m.membershipType, SUM(p.amount) AS totalRevenue 
        FROM Payment p
        JOIN MembershipDetails m ON p.memberId = m.userId
        WHERE p.paymentDate >= DATEADD(MONTH, -6, EOMONTH(GETDATE())) 
            AND p.status = 'Completed'
        GROUP BY YEAR(p.paymentDate), MONTH(p.paymentDate), m.membershipType
        ORDER BY Year ASC, Month ASC, m.membershipType;
    `;
    executeQuery(res, query);
});

// API to process a payment using a stored procedure
app.post('/api/process-payment', checkDbConnection, async (req, res) => {
    const { paymentId } = req.body;

    if (!paymentId) {
        return res.status(400).json({ error: 'Payment ID is required' });
    }

    const inputs = [
        { name: 'paymentId', type: sql.Int, value: paymentId }
    ];

    try {
        await executeProcedure(res, 'ProcessPayment', inputs);
    } catch (err) {
        console.error('Error processing payment:', err);
        res.status(500).json({ error: 'Failed to process payment' });
    }
});

// API to fetch members with pending payments
app.get('/api/pending-payments', checkDbConnection, async (req, res) => {
    const query = `
        SELECT p.paymentId, p.memberId, u.fName, u.lName, p.amount, p.status
        FROM Payment p
        JOIN gymUser u ON p.memberId = u.userId
        WHERE p.status = 'Pending';
    `;
    executeQuery(res, query);
});

// API to remove inactive members
app.delete('/api/remove-inactive-members', checkDbConnection, async (req, res) => {
    const query = `
        DELETE FROM gymUser
        WHERE userId IN (
            SELECT m.userId
            FROM MembershipDetails m
            WHERE m.membershipStatus = 'Inactive'
        );
    `;

    try {
        await pool.request().query(query);
        res.json({ message: 'Inactive members removed successfully' });
    } catch (err) {
        console.error('Error removing inactive members:', err);
        res.status(500).json({ error: 'Failed to remove inactive members' });
    }
});

// API to fetch all members
app.get('/api/members', checkDbConnection, async (req, res) => {
    const query = `
        SELECT u.userId, u.fName, u.lName, u.email, m.membershipType
        FROM gymUser u
        JOIN MembershipDetails m ON u.userId = m.userId
        WHERE u.userRole = 'Member';
    `;
    executeQuery(res, query);
});

// API to fetch all trainers
app.get('/api/trainers', checkDbConnection, async (req, res) => {
    const query = `
        SELECT u.userId, u.fName, u.lName, u.email, t.specialization, t.experienceYears
        FROM gymUser u
        JOIN TrainerData t ON u.userId = t.userId
        WHERE u.userRole = 'Trainer';
    `;
    executeQuery(res, query);
});

// API to fetch user details using stored procedure
app.get('/api/user-details', checkDbConnection, async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
    }

    const inputs = [{ name: 'userId', type: sql.Int, value: userId }];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.execute('GetUserDetails');

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(result.recordset[0]);
    } catch (err) {
        console.error("Error fetching user details:", err.message);
        res.status(500).json({ error: 'Failed to fetch user details' });
    }
});

// API to fetch user classes using stored procedure
app.get('/api/user-classes', checkDbConnection, async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
    }

    const inputs = [{ name: 'userId', type: sql.Int, value: userId }];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.execute('GetUserClasses');

        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching user classes:", err.message);
        res.status(500).json({ error: 'Failed to fetch user classes' });
    }
});

// API to fetch membership status using stored procedure
app.get('/api/membership-status', checkDbConnection, async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
    }

    const inputs = [{ name: 'userId', type: sql.Int, value: userId }];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.execute('GetMembershipStatus');

        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching membership status:", err.message);
        res.status(500).json({ error: 'Failed to fetch membership status' });
    }
});

// API to fetch workout plan using stored procedure
app.get('/api/workout-plan', checkDbConnection, async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
    }

    const inputs = [{ name: 'userId', type: sql.Int, value: userId }];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.execute('GetWorkoutPlan');

        res.json(result.recordset[0] || null);
    } catch (err) {
        console.error("Error fetching workout plan:", err.message);
        res.status(500).json({ error: 'Failed to fetch workout plan' });
    }
});

// API to fetch attendance using stored procedure
app.get('/api/attendance', checkDbConnection, async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
    }

    const inputs = [{ name: 'userId', type: sql.Int, value: userId }];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.execute('GetAttendance');

        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching attendance:", err.message);
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
});

// API to fetch class days
app.get('/api/class-days', checkDbConnection, async (req, res) => {
    const { userId } = req.query;

    if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
    }

    const query = `
        SELECT c.className, cd.Day AS day
        FROM Class_Enrollment ce
        JOIN Class c ON ce.classId = c.classId
        JOIN ClassDays cd ON c.classId = cd.classId
        WHERE ce.memberId = @userId;
    `;
    const inputs = [{ name: 'userId', type: sql.Int, value: userId }];

    try {
        const request = pool.request();
        inputs.forEach(input => request.input(input.name, input.type, input.value));
        const result = await request.query(query);

        res.json(result.recordset);
    } catch (err) {
        console.error("Error fetching class days:", err.message);
        res.status(500).json({ error: 'Failed to fetch class days' });
    }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});