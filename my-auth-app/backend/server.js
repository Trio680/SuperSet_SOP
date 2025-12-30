import express from 'express';
import pg from 'pg';
import bcrypt from 'bcrypt';
import session from 'express-session';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';


dotenv.config();


/* async function checkDashboardAvailability(uid) {
  try {
    const url = `http://192.168.9.116:3000/d/${uid}`;

    const response = await axios.head(url, {
      timeout: 3000,
      validateStatus: (status) => status < 500
    });
    console.log(response.status);

   
    return response.status === 200 || response.status === 302;
  } catch (error) {
    console.error(`❌ Dashboard check failed for ${uid}`, error.message);
    return false;
  }
}
 */

async function checkDashboardAvailability(uid) {
  try {
    const response = await axios.get(
      'http://192.168.9.116:3000/api/search',
      { validateStatus: () => true }
    );

    if (!Array.isArray(response.data)) {
      console.warn('⚠️ Grafana search did not return an array');
      return false;
    }

    const normalizedUid = String(uid).trim();

    const found = response.data.some(d =>
      String(d.uid).trim() === normalizedUid
    );

    console.log('🔍 Checking UID:', normalizedUid);
    console.log('📦 Available UIDs:', response.data.map(d => d.uid));
    console.log('✅ Match found:', found);

    return found;
  } catch (err) {
    console.error('❌ Availability check failed:', err.message);
    return false;
  }
}


const { Pool } = pg;
const app = express();

// Database connection
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Error connecting to the database:', err.stack);
  } else {
    console.log('✅ Database connected successfully');
    release();
  }
});

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  credentials: true // Allow cookies to be sent
}));

app.use(express.json());

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    httpOnly: true,
    secure: false, // Set to true if using HTTPS
    sameSite: 'lax'
  }
}));

// Routes

// 1. Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Query user from database
    const result = await pool.query(
      'SELECT user_id, name, email, password_hash, role  , superset_role FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = result.rows[0];

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Store user in session (exclude password_hash)
    req.session.user = {
      user_id: user.user_id,
      name: user.name,
      email: user.email,
      role: user.role,
      superset_role : user.superset_role
    };

    // Return user data
    res.json({
      success: true,
      user: req.session.user
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

app.get('/api/test', (req, res) => res.send('Server is alive!'));


app.post('/api/test-post', (req, res) => {
  res.json({ success: true, message: 'POST route works!' });
});




//// 2. CreateUser endpoint
app.post('/api/create-user', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      role_id,
      gender,
      superset_role,
      created_by
    } = req.body;

    console.log('CreateUser route called');
    console.log('Request body:', req.body);

    // 1️⃣ Input validation
    if (!name || !email || !password || !role || !role_id || !gender || !superset_role || !created_by) {
      console.log('Validation failed - missing fields');
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // 2️⃣ Hash password (use the bcrypt already imported at top)
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);
    console.log('Password hashed successfully');

    // 3️⃣ Call PostgreSQL function
    console.log('Calling CreateUser function with params:', {
      name, email, role, role_id, gender, superset_role, created_by
    });

    const result = await pool.query(
      'SELECT * FROM "CreateUser"($1, $2, $3, $4, $5, $6, $7, $8)',
      [name, email, password_hash, role, role_id, gender, superset_role, created_by]
    );

    console.log('CreateUser function result:', result.rows);

    if (result.rows.length === 0) {
      throw new Error('CreateUser function returned no rows');
    }

    const user = result.rows[0];

    // 4️⃣ Return created user (excluding password_hash)
    res.status(201).json({
      success: true,
      user: {
        user_id: user.out_user_id,
        name: user.out_name,
        email: user.out_email,
        role: user.out_role,
        role_id: user.out_role_id,
        gender: user.out_gender,
        superset_role: user.out_superset_role,
        created_by: user.out_created_by,
        created_at: user.out_created_at
      }
    });

  } catch (error) {
    console.error('CreateUser error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
      stack: error.stack
    });

    // Handle unique email violation (check both code and message)
    if (error.code === '23505' || error.message?.includes('duplicate key value')) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// GET all users
app.get('/api/users', async (req, res) => {
  try {
    console.log('GetAllUsers route called');

    // Call PostgreSQL function
    const result = await pool.query('SELECT * FROM "GetAllUsers"()');

    console.log('GetAllUsers function result:', result.rows.length, 'users found');

    // Return users list
    res.status(200).json({
      success: true,
      users: result.rows.map(user => ({
        id: user.out_user_id,
        user_id: user.out_user_id,
        name: user.out_name,
        email: user.out_email,
        role: user.out_role,
        role_id: user.out_role_id,
        gender: user.out_gender,
        supersetRole: user.out_superset_role,
        superset_role: user.out_superset_role,
        created_by: user.out_created_by,
        created_at: user.out_created_at,
        updated_by: user.out_updated_by,
        updated_at: user.out_updated_at
      }))
    });

  } catch (error) {
    console.error('GetAllUsers error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


 /* app.get('/api/dashboards', async (req , res) =>{
  try {
    console.log('All dashboards route called');

    const result = await pool.query('SELECT * FROM "GetDashboards"()');

    res.status(200).json({
      success : true,
      dashboards : result.rows.map(dashboard =>({
      dashboard_id : dashboard.dashboard_id,
      dashboard_name : dashboard.name,
      slug : dashboard.slug,
      dashboard_type : dashboard.dashboard_type
      }))
    })
  } catch (error) {

    res.status(500).json({
      success : false,
      message : 'failed to fetch dashboards'
    })
    console.error('Dashboard fetching error',error);
    console.error('Error Details',{
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    })
    
  }
})  */



/* app.get('/api/dashboards', async (req, res) => {
  try {
    console.log('Fetching dashboards from Grafana');

    const grafanaResponse = await axios.get(
      'http://localhost:3000/api/search?type=dash-db',
      {
        headers: {
          Authorization: `Bearer ${process.env.GRAFANA_API_KEY}`
        }
      }
    );

    const dashboards = grafanaResponse.data.map(d => ({
      dashboard_id: d.id,
      dashboard_name: d.title,
      slug: d.uid,
      dashboard_type: 'live reports',
      url: d.url,
      folder: d.folderTitle || null
    }));

    res.status(200).json({
      success: true,
      dashboards
    });

  } catch (error) {
    console.error('Grafana dashboard fetch failed', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch Grafana dashboards'
    });
  }
});

 */
app.get('/api/dashboards', async (req, res) => {
  try {
    console.log('[BACKEND] Fetching dashboards from Grafana (anonymous)');

    const grafanaResponse = await axios.get(
      'http://192.168.9.116:3000/api/search?type=dash-db',
      {
        auth: {
          username: 'admin',          // 🔐 Grafana username
          password: 'Admin@123'       // 🔐 Grafana password
        }
      }
    );

    console.log(
      '[BACKEND] Grafana dashboards received:',
      grafanaResponse.data.length
    );

    const dashboards = grafanaResponse.data.map(d => ({
      dashboard_id: d.id,
      dashboard_name: d.title,
      dashboard_type: 'live reports',
      grafana_uid: d.uid,
      url: d.url,
      folder: d.folderTitle || null
    }));

    console.log('[BACKEND] Final dashboards sent to frontend:', dashboards);

    res.status(200).json({
      success: true,
      dashboards
    });

  } catch (error) {
    console.error('[BACKEND] Grafana fetch failed:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch Grafana dashboards'
    });
  }
});



/* app.get('/api/live-reports/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    console.log('==============================');
    console.log('[LIVE REPORTS API]');
    console.log('➡️ User ID:', userId);

    const dbResult = await pool.query(
      'SELECT * FROM "GetLiveReportsForUser"($1)',
      [parseInt(userId)]
    );

    console.log('📦 Raw DB rows:', dbResult.rows);

    const dashboards = dbResult.rows.map(d => ({
      dashboard_id: d.out_dashboard_id,
      dashboard_name: d.out_dashboard_name,
      dashboard_type: d.out_dashboard_type,
      grafana_uid: d.out_grafana_uid,
      user_role: d.out_user_role
    }));

    console.log('✅ Final dashboards sent to frontend:', dashboards);

    res.json({
      success: true,
      dashboards
    });

  } catch (error) {
    console.error('❌ LIVE REPORTS ERROR:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch live reports'
    });
  }
});

 */
app.get('/api/live-reports/:userId', async (req, res) => {
  try {
    const userId = parseInt(req.params.userId);

    const dbResult = await pool.query(
      'SELECT * FROM "GetLiveReportsForUser"($1)',
      [userId]
    );

    const dashboards = await Promise.all(
      dbResult.rows.map(async (row) => ({
        dashboard_id: row.out_dashboard_id,
        dashboard_name: row.out_dashboard_name,
        dashboard_type: row.out_dashboard_type,
        grafana_uid: row.out_grafana_uid,
        user_role: row.out_user_role,
        isAvailable: await checkDashboardAvailability(row.out_grafana_uid)
      }))
    );

    console.log('✅ Final dashboards:', dashboards);

    res.json({ success: true, dashboards });
  } catch (err) {
    console.error('❌ LIVE REPORT ERROR:', err);
    res.status(500).json({ success: false });
  }
});





// =====================================================
// API Route: Get Historical Reports for User
// =====================================================
app.get('/api/historical-reports/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('GetHistoricalReportsForUser route called for userId:', userId);

    // Validate userId
    if (!userId || isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    
    const result = await pool.query(
      'SELECT * FROM "GetHistoricalReportsForUser"($1)',
      [parseInt(userId)]
    );

    console.log('GetHistoricalReportsForUser function result:', result.rows.length, 'dashboards found');

   
    res.status(200).json({
      success: true,
      dashboards: result.rows.map(dashboard => ({
        dashboard_id: dashboard.out_dashboard_id,
        dashboard_name: dashboard.out_dashboard_name,
        report_configurations: dashboard.out_report_configurations, // NEW: JSONB array
        user_role: dashboard.out_user_role
      })),
      userRole: result.rows.length > 0 ? result.rows[0].out_user_role : null,
      totalCount: result.rows.length
    });

  } catch (error) {
    console.error('GetHistoricalReportsForUser error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    });

    
    if (error.message.includes('User not found')) {
      return res.status(404).json({
        success: false,
        message: 'User not found or has no role assigned'
      });
    }

    if (error.message.includes('Role not found')) {
      return res.status(404).json({
        success: false,
        message: 'User role not found or has no permissions'
      });
    }

    if (error.message.includes('Invalid dashboard_id format')) {
      return res.status(500).json({
        success: false,
        message: 'Invalid dashboard configuration in permissions'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch historical reports',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


// =====================================================
// API Route: Get Live Reports for User
// =====================================================
app.get('/api/live-reports/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    console.log('GetLiveReportsForUser route called for userId:', userId);

    // Validate userId
    if (!userId || isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Call PostgreSQL function
    const result = await pool.query(
      'SELECT * FROM "GetLiveReportsForUser"($1)',
      [parseInt(userId)]
    );

    console.log('GetLiveReportsForUser function result:', result.rows.length, 'dashboards found');

    // Return dashboards list
    res.status(200).json({
      success: true,
      dashboards: result.rows.map(dashboard => ({
        dashboard_id: dashboard.out_dashboard_id,
        dashboard_name: dashboard.out_dashboard_name,
        slug: dashboard.out_slug,
        created_at: dashboard.out_created_at,
        dashboard_type: dashboard.out_dashboard_type
      })),
      userRole: result.rows.length > 0 ? result.rows[0].out_user_role : null,
      totalCount: result.rows.length
    });

  } catch (error) {
    console.error('GetLiveReportsForUser error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    });

    // Handle specific errors
    if (error.message.includes('User not found')) {
      return res.status(404).json({
        success: false,
        message: 'User not found or has no role assigned'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to fetch live reports',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// DELETE user by ID
app.delete('/api/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const deletedBy = 1; // TODO: Replace with actual logged-in user ID from session

    console.log('DeleteUser route called for user_id:', userId);

    // Validation
    if (!userId || isNaN(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    // Call PostgreSQL function
    const result = await pool.query(
      'SELECT * FROM "DeleteUser"($1, $2)',
      [userId, deletedBy]
    );

    console.log('DeleteUser function result:', result.rows);

    if (result.rows.length === 0) {
      throw new Error('DeleteUser function returned no rows');
    }

    const deleteResult = result.rows[0];

    if (!deleteResult.out_success) {
      return res.status(404).json({
        success: false,
        message: deleteResult.out_message
      });
    }

    // Return success
    res.status(200).json({
      success: true,
      message: deleteResult.out_message,
      deletedUser: {
        user_id: deleteResult.out_deleted_user_id,
        name: deleteResult.out_deleted_user_name
      }
    });

  } catch (error) {
    console.error('DeleteUser error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


// DELETE role by ID
app.delete('/api/roles/:id', async (req, res) => {
  try {
    const roleId = parseInt(req.params.id);
    const deletedBy = req.body.deleted_by || 1; // TODO: Get from session

    console.log('DeleteRole route called for role_id:', roleId);

    // Validation
    if (!roleId || isNaN(roleId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role ID'
      });
    }

    console.log('Calling DeleteRole function with params:', {
      role_id: roleId,
      deleted_by: deletedBy
    });

    // Call PostgreSQL function
    const result = await pool.query(
      'SELECT * FROM "DeleteRole"($1, $2)',
      [roleId, deletedBy]
    );

    console.log('DeleteRole function result:', result.rows);

    if (result.rows.length === 0) {
      throw new Error('DeleteRole function returned no rows');
    }

    const deleteResult = result.rows[0];

    if (!deleteResult.out_success) {
      // Check if it's because of assigned users
      if (deleteResult.out_message.includes('assigned users')) {
        return res.status(400).json({
          success: false,
          message: deleteResult.out_message,
          assignedUsers: parseInt(deleteResult.out_assigned_users) || 0
        });
      }
      
      return res.status(404).json({
        success: false,
        message: deleteResult.out_message
      });
    }

    // Return success
    res.status(200).json({
      success: true,
      message: deleteResult.out_message,
      deletedRole: {
        role_id: deleteResult.out_deleted_role_id,
        role_name: deleteResult.out_deleted_role_name
      }
    });

  } catch (error) {
    console.error('DeleteRole error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      message: 'Failed to delete role',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// UPDATE role by ID
app.put('/api/roles/:id', async (req, res) => {
  try {
    const roleId = parseInt(req.params.id);
    const { role_name, permissions, updated_by } = req.body;

    console.log('UpdateRole route called for role_id:', roleId);
    console.log('Request body:', req.body);

    // Validation
    if (!roleId || isNaN(roleId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role ID'
      });
    }

    if (!role_name || !permissions || !updated_by) {
      console.log('Validation failed - missing fields');
      return res.status(400).json({
        success: false,
        message: 'Role name, permissions, and updated_by are required'
      });
    }

    if (!Array.isArray(permissions) || permissions.length === 0) {
      console.log('Validation failed - invalid permissions');
      return res.status(400).json({
        success: false,
        message: 'At least one permission is required'
      });
    }

    // Convert permissions array to JSONB
    const permissionsJson = JSON.stringify(permissions);

    console.log('Calling UpdateRole function with params:', {
      role_id: roleId,
      role_name,
      permissions: permissionsJson,
      updated_by
    });

    // Call PostgreSQL function
    const result = await pool.query(
      'SELECT * FROM "UpdateRole"($1, $2, $3::jsonb, $4)',
      [roleId, role_name, permissionsJson, updated_by]
    );

    console.log('UpdateRole function result:', result.rows);

    if (result.rows.length === 0) {
      throw new Error('UpdateRole function returned no rows');
    }

    const roleResult = result.rows[0];

    if (!roleResult.out_success) {
      const statusCode = roleResult.out_message.includes('not found') ? 404 : 409;
      return res.status(statusCode).json({
        success: false,
        message: roleResult.out_message
      });
    }

    // Return updated role
    res.status(200).json({
      success: true,
      message: roleResult.out_message,
      role: {
        role_id: roleResult.out_role_id,
        role_name: roleResult.out_role_name,
        permissions: roleResult.out_permissions,
        updated_by: roleResult.out_updated_by,
        updated_at: roleResult.out_updated_at
      }
    });

  } catch (error) {
    console.error('UpdateRole error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      message: 'Failed to update role',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// CREATE new role
app.post('/api/roles', async (req, res) => {
  try {
    const { role_name, permissions, created_by } = req.body;

    console.log('CreateRole route called');
    console.log('Request body:', req.body);

    // Validation
    if (!role_name || !permissions || !created_by) {
      console.log('Validation failed - missing fields');
      return res.status(400).json({
        success: false,
        message: 'Role name, permissions, and created_by are required'
      });
    }

    if (!Array.isArray(permissions) || permissions.length === 0) {
      console.log('Validation failed - invalid permissions');
      return res.status(400).json({
        success: false,
        message: 'At least one permission is required'
      });
    }

    // Convert permissions array to JSONB
    // Frontend sends: [{ dashboard_name, dashboard_id, dashboard_type, report_configurations }]
    const permissionsJson = JSON.stringify(permissions);

    console.log('Calling CreateRole function with params:', {
      role_name,
      permissions: permissionsJson,
      created_by
    });

    // Call PostgreSQL function with JSONB
    const result = await pool.query(
      'SELECT * FROM "CreateRole"($1, $2::jsonb, $3)',
      [role_name, permissionsJson, created_by]
    );

    console.log('CreateRole function result:', result.rows);

    if (result.rows.length === 0) {
      throw new Error('CreateRole function returned no rows');
    }

    const roleResult = result.rows[0];

    if (!roleResult.out_success) {
      console.log('Role creation failed:', roleResult.out_message);
      return res.status(409).json({
        success: false,
        message: roleResult.out_message
      });
    }

    // Return created role
    res.status(201).json({
      success: true,
      message: roleResult.out_message,
      role: {
        role_id: roleResult.out_role_id,
        role_name: roleResult.out_role_name,
        permissions: roleResult.out_permissions, // Already JSONB from database
        created_by: roleResult.out_created_by,
        created_at: roleResult.out_created_at
      }
    });

  } catch (error) {
    console.error('CreateRole error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      constraint: error.constraint,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      message: 'Failed to create role',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});


//Get Roles For SuperSet
app.get('/api/supersetroles', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM "GetRoles"()');

    // Custom mapping
    const roles = result.rows.map(role => ({
      role_id: role.role_id,
      name: role.role_name,
      permissions: role.permissions || []
    }));

    res.status(200).json({
      success: true,
      roles: roles
    });

  } catch (error) {
    console.error('Error fetching roles:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch roles'
    });
  }
});

// Get System Roles
app.get('/api/systemroles', async (req, res) => {
  try {
    // Call the PostgreSQL function
    const result = await pool.query('SELECT * FROM "GetSystemRoles"()');

    // Map the output to a clean structure
    const roles = result.rows.map(role => ({
      system_role_id: role.out_system_role_id,
      name: role.out_system_role_name,
      description: role.out_system_role_description,
      created_at: role.out_created_at,
      updated_at: role.out_updated_at
    }));

    res.status(200).json({
      success: true,
      roles: roles
    });

  } catch (error) {
    console.error('Error fetching system roles:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch system roles'
    });
  }
});
// GET all roles
app.get('/api/roles', async (req, res) => {
  try {
    console.log('GetAllRoles route called');

    // Call PostgreSQL function
    const result = await pool.query('SELECT * FROM "GetAllRoles"()');

    console.log('GetAllRoles function result:', result.rows.length, 'roles found');

    // Return roles list
    res.status(200).json({
      success: true,
      roles: result.rows.map(role => {
        // Parse permissions if it's a string (shouldn't be needed with JSONB, but safe)
        let permissions = role.out_permissions;
        
        // If permissions is a string, parse it
        if (typeof permissions === 'string') {
          try {
            permissions = JSON.parse(permissions);
          } catch (e) {
            console.warn('Failed to parse permissions for role:', role.out_role_id);
            permissions = [];
          }
        }
        
        // Ensure permissions is always an array
        if (!Array.isArray(permissions)) {
          permissions = [];
        }

        return {
          id: role.out_role_id,
          role_id: role.out_role_id,
          name: role.out_role_name,
          role_name: role.out_role_name,
          permissions: permissions,  // Now contains full JSONB structure with report_configurations
          created_by: role.out_created_by,
          created_at: role.out_created_at,
          updated_by: role.out_updated_by,
          updated_at: role.out_updated_at,
          assignedUsers: parseInt(role.out_assigned_users) || 0
        };
      })
    });

  } catch (error) {
    console.error('GetAllRoles error:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack
    });

    res.status(500).json({
      success: false,
      message: 'Failed to fetch roles',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 2. Get current user (check if logged in)
app.get('/api/user', (req, res) => {
  if (req.session.user) {
    res.json({
      success: true,
      user: req.session.user
    });
  } else {
    res.json({
      success: false,
      user: null
    });
  }
});

// 3. Logout endpoint
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to logout'
      });
    }
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});