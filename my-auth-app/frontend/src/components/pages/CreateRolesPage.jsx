
// import { useState, useEffect } from 'react';
// import { Modal, Form, Input, Select, Button, message, Tag, Dropdown, Spin, Tabs, Card, Empty } from 'antd';
// import { MoreOutlined, EyeOutlined, PlusOutlined, DeleteOutlined, FilterOutlined, CloseCircleOutlined, EditOutlined,  ExclamationCircleOutlined  } from '@ant-design/icons';
// import 'antd/dist/reset.css';
// import axios from 'axios';
// import { RiLockFill } from 'react-icons/ri';
// import { getSupersetAccessToken, SUPERSET_CONFIG } from '../../services/supersetService';


// const { Option, OptGroup } = Select;
// const { TabPane } = Tabs;

// function CreateRolesPage({ user }) {
//   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
//   const [isViewModalOpen, setIsViewModalOpen] = useState(false);
//   const [selectedRole, setSelectedRole] = useState(null);
//   const [form] = Form.useForm();
//   const [loading, setLoading] = useState(false);
//   const [roles, setRoles] = useState([]);
//   const [fetchingRoles, setFetchingRoles] = useState(true);
//   const [historicalDashboards, setHistoricalDashboards] = useState([]);
//   const [liveDashboards, setLiveDashboards] = useState([]);
//   const [fetchingDashboards, setFetchingDashboards] = useState(false);
//   const [activeTab, setActiveTab] = useState('general');
//   const [isEditModalOpen, setIsEditModalOpen] = useState(false);
//   const [editingRole, setEditingRole] = useState(null);
//   const [editForm] = Form.useForm();
//   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
//   const [roleToDelete, setRoleToDelete] = useState(null);
//   const [deleteLoading, setDeleteLoading] = useState(false);

//   // Dashboard configurations: array of { dashboard_name, dashboard_id, report_configurations }
//   const [dashboardConfigurations, setDashboardConfigurations] = useState([]);

//   // Store columns for each dashboard
//   const [dashboardColumns, setDashboardColumns] = useState({});
//   const [loadingColumns, setLoadingColumns] = useState({});

//   // Fetch roles on component mount
//   useEffect(() => {
//     fetchRoles();
//     fetchHistoricalDashboardsFromSuperset();
//     fetchLiveDashboardsFromDatabase();
//   }, []);

//   // Fetch roles from API
//   const fetchRoles = async () => {
//     setFetchingRoles(true);
//     try {
//       const response = await axios.get('/api/roles');

//       if (response.data.success) {
//         setRoles(response.data.roles);
//         console.log('Roles fetched:', response.data.roles.length);
//       }
//     } catch (error) {
//       console.error('Fetch roles error:', error);
//       message.error('Failed to load roles');
//     } finally {
//       setFetchingRoles(false);
//     }
//   };

//   // Fetch HISTORICAL dashboards from Superset API (WITH AUTHENTICATION)
//   const fetchHistoricalDashboardsFromSuperset = async () => {
//     setFetchingDashboards(true);
//     try {
//       console.log('🔐 Fetching historical dashboards with authentication...');
      
//       // Get access token using shared authentication
//       const accessToken = await getSupersetAccessToken();
      
//       const response = await axios.get(`${SUPERSET_CONFIG.url}/api/v1/dashboard/`, {
//         headers: {
//           'Authorization': `Bearer ${accessToken}`,
//           'Content-Type': 'application/json'
//         }
//       });

//       if (response.data && response.data.result) {
//         // Map Superset API response to our format
//         const dashboards = response.data.result.map(dashboard => ({
//           dashboard_id: dashboard.id,
//           dashboard_name: dashboard.dashboard_title,
//           dashboard_type: 'historical reports',
//           url: dashboard.url,
//           uuid: dashboard.uuid,
//           status: dashboard.status
//         }));

//         setHistoricalDashboards(dashboards);
//         console.log('✓ Historical dashboards fetched from Superset:', dashboards.length);
//       }
//     } catch (error) {
//       console.error('❌ Failed to fetch historical dashboards from Superset', error);
      
//       // Better error messages
//       if (error.response?.status === 401) {
//         message.error('Authentication failed. Please check Superset credentials.');
//       } else if (error.response?.status === 403) {
//         message.error('Access denied. Insufficient permissions to fetch dashboards.');
//       } else {
//         message.error('Failed to load historical dashboards');
//       }
//     } finally {
//       setFetchingDashboards(false);
//     }
//   };

//   // Fetch LIVE dashboards from your database
//   const fetchLiveDashboardsFromDatabase = async () => {
//     try {
//       const response = await axios.get('/api/dashboards');
//       if (response.data.success) {
//         // Filter only live reports from database
//         const liveDashboardsOnly = response.data.dashboards.filter(
//           d => d.dashboard_type === 'live reports'
//         );
//         setLiveDashboards(liveDashboardsOnly);
//         console.log('✓ Live dashboards fetched from database:', liveDashboardsOnly.length);
//       }
//     } catch (error) {
//       console.error('Failed to fetch live dashboards', error);
//       message.error('Failed to load live dashboards');
//     }
//   };

//   // Fetch columns for a specific dashboard from Superset (WITH AUTHENTICATION)
//   const fetchDashboardColumns = async (dashboardId) => {
//     // Check if already fetched
//     if (dashboardColumns[dashboardId]) {
//       return dashboardColumns[dashboardId];
//     }

//     setLoadingColumns(prev => ({ ...prev, [dashboardId]: true }));

//     try {
//       console.log(`🔐 Fetching columns for dashboard ${dashboardId} with authentication...`);
      
//       // Get access token using shared authentication
//       const accessToken = await getSupersetAccessToken();
      
//       const response = await axios.get(
//         `${SUPERSET_CONFIG.url}/api/v1/dashboard/${dashboardId}/datasets`,
//         {
//           headers: {
//             'Authorization': `Bearer ${accessToken}`,
//             'Content-Type': 'application/json'
//           }
//         }
//       );

//       if (response.data && response.data.result && response.data.result.length > 0) {
//         // Get all column names from the first dataset
//         const dataset = response.data.result[0];
//         const columns = dataset.columns.map(col => col.column_name);

//         console.log(`✓ Columns fetched for dashboard ${dashboardId}:`, columns);

//         // Store columns in state
//         setDashboardColumns(prev => ({
//           ...prev,
//           [dashboardId]: columns
//         }));

//         return columns;
//       }

//       return [];
//     } catch (error) {
//       console.error(`❌ Failed to fetch columns for dashboard ${dashboardId}:`, error);
      
//       // Better error messages
//       if (error.response?.status === 401) {
//         message.error('Authentication expired. Refreshing...');
//         // Token might be expired, try one more time
//         try {
//           const accessToken = await getSupersetAccessToken();
//           const retryResponse = await axios.get(
//             `${SUPERSET_CONFIG.url}/api/v1/dashboard/${dashboardId}/datasets`,
//             {
//               headers: {
//                 'Authorization': `Bearer ${accessToken}`,
//                 'Content-Type': 'application/json'
//               }
//             }
//           );
          
//           if (retryResponse.data && retryResponse.data.result && retryResponse.data.result.length > 0) {
//             const dataset = retryResponse.data.result[0];
//             const columns = dataset.columns.map(col => col.column_name);
            
//             setDashboardColumns(prev => ({
//               ...prev,
//               [dashboardId]: columns
//             }));
            
//             return columns;
//           }
//         } catch (retryError) {
//           message.error('Failed to load columns after retry');
//         }
//       } else {
//         message.error(`Failed to load columns for this dashboard`);
//       }
      
//       return [];
//     } finally {
//       setLoadingColumns(prev => ({ ...prev, [dashboardId]: false }));
//     }
//   };

//   // Get all dashboards combined
//   const getAllDashboards = () => {
//     return [...historicalDashboards, ...liveDashboards];
//   };

//   // Handle dashboard selection change
//   const handleDashboardSelectionChange = (selectedDashboardNames) => {
//     const allDashboards = getAllDashboards();

//     // Get full dashboard objects for selected dashboards
//     const selectedDashboards = allDashboards.filter(d =>
//       selectedDashboardNames.includes(d.dashboard_name)
//     );

//     // Create or update configurations ONLY for historical reports
//     const newConfigurations = selectedDashboards
//       .filter(dashboard => dashboard.dashboard_type === 'historical reports')
//       .map(dashboard => {
//         // Check if configuration already exists
//         const existing = dashboardConfigurations.find(
//           dc => dc.dashboard_id === dashboard.dashboard_id
//         );

//         if (existing) {
//           return existing; // Keep existing configuration
//         } else {
//           // Fetch columns for this dashboard
//           fetchDashboardColumns(dashboard.dashboard_id);

//           // Create new configuration with empty filters
//           return {
//             dashboard_name: dashboard.dashboard_name,
//             dashboard_id: dashboard.dashboard_id,
//             dashboard_type: dashboard.dashboard_type,
//             report_configurations: []
//           };
//         }
//       });

//     setDashboardConfigurations(newConfigurations);
//   };

//   // Add filter row to specific dashboard
//   const addFilterRow = (dashboardId) => {
//     setDashboardConfigurations(prev =>
//       prev.map(dc => {
//         if (dc.dashboard_id === dashboardId) {
//           return {
//             ...dc,
//             report_configurations: [
//               ...dc.report_configurations,
//               { filter_by: '', values: '' }
//             ]
//           };
//         }
//         return dc;
//       })
//     );
//   };

//   // Remove filter row from specific dashboard
//   const removeFilterRow = (dashboardId, filterIndex) => {
//     setDashboardConfigurations(prev =>
//       prev.map(dc => {
//         if (dc.dashboard_id === dashboardId) {
//           return {
//             ...dc,
//             report_configurations: dc.report_configurations.filter(
//               (_, index) => index !== filterIndex
//             )
//           };
//         }
//         return dc;
//       })
//     );
//   };

//   // Update filter in specific dashboard
//   const updateFilter = (dashboardId, filterIndex, field, value) => {
//     setDashboardConfigurations(prev =>
//       prev.map(dc => {
//         if (dc.dashboard_id === dashboardId) {
//           const updatedConfigs = [...dc.report_configurations];
//           updatedConfigs[filterIndex] = {
//             ...updatedConfigs[filterIndex],
//             [field]: value
//           };
//           return {
//             ...dc,
//             report_configurations: updatedConfigs
//           };
//         }
//         return dc;
//       })
//     );
//   };

//   // Show create modal
//   const showCreateModal = () => {
//     setIsCreateModalOpen(true);
//     setActiveTab('general');
//     setDashboardConfigurations([]);
//   };

//   // Show view modal with role details
//   const showViewModal = (role) => {
//     setSelectedRole(role);
//     setIsViewModalOpen(true);
//   };

//   // Handle create modal cancel
//   const handleCreateCancel = () => {
//     setIsCreateModalOpen(false);
//     form.resetFields();
//     setDashboardConfigurations([]);
//     setActiveTab('general');
//   };

//   // Handle view modal cancel
//   const handleViewCancel = () => {
//     setIsViewModalOpen(false);
//     setSelectedRole(null);
//   };

//   // Handle create role - Updated submission
//   const handleCreateRole = async (values) => {
//     setLoading(true);

//     try {
//       const allDashboards = getAllDashboards();

//       // Get all selected dashboards
//       const selectedDashboards = allDashboards.filter(d =>
//         values.permissions.includes(d.dashboard_name)
//       );

//       // Prepare permissions with configurations as JSONB structure
//       const permissions = selectedDashboards.map(dashboard => {
//         // Find configuration if it exists (only for historical reports)
//         const config = dashboardConfigurations.find(
//           dc => dc.dashboard_id === dashboard.dashboard_id
//         );

//         return {
//           dashboard_name: dashboard.dashboard_name,
//           dashboard_id: dashboard.dashboard_id,
//           dashboard_type: dashboard.dashboard_type,
//           report_configurations: config ? config.report_configurations.filter(
//             rc => rc.filter_by && rc.values
//           ) : []
//         };
//       });

//       console.log('Submitting role with permissions:', permissions);

//       // Call backend API - permissions will be sent as JSON array
//       const response = await axios.post('/api/roles', {
//         role_name: values.roleName,
//         permissions: permissions,  // Sent as array of objects
//         created_by: user.user_id
//       });

//       if (response.data.success) {
//         message.success('Superset role created successfully!');
//         await fetchRoles();
//         setIsCreateModalOpen(false);
//         form.resetFields();
//         setDashboardConfigurations([]);
//         setActiveTab('general');
//       }

//     } catch (error) {
//       console.error('Create role error:', error);

//       if (error.response?.data?.message) {
//         message.error(error.response.data.message);
//       } else if (error.response?.status === 409) {
//         message.error('Role with this name already exists!');
//       } else {
//         message.error('Failed to create role. Please try again.');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Dropdown menu items for each role
//   const getMenuItems = (role) => [
//     {
//       key: 'edit',
//       label: 'Edit',
//       icon: <EditOutlined />,
//       onClick: () => showEditModal(role)
//     },
//     {
//       key: 'view',
//       label: 'View Details',
//       icon: <EyeOutlined />,
//       onClick: () => showViewModal(role)
//     },
//     {
//       key: 'delete',
//       label: 'Delete',
//       icon: <DeleteOutlined />,
//       danger: true,
//       disabled: role.assignedUsers > 0, // Disable if users are assigned
//       onClick: () => showDeleteModal(role)
//     }
//   ];

//   // Get role color based on name
//   const getRoleColor = (roleName) => {
//     const colors = {
//       'Admin': '#f50',
//       'Analyst': '#2db7f5',
//       'Viewer': '#87d068',
//       'Manager': '#108ee9',
//       'Developer': '#9254de'
//     };
//     return colors[roleName] || '#ff6b35';
//   };

//   // Get creator name from created_by ID
//   const getCreatorName = (createdBy) => {
//     return createdBy ? `User ${createdBy}` : 'System';
//   };

//   // Get available columns for a dashboard
//   const getAvailableColumns = (dashboardId) => {
//     return dashboardColumns[dashboardId] || [];
//   };

//   // Get dashboard icon and color based on type
//   const getDashboardStyle = (dashboardType) => {
//     if (dashboardType === 'historical reports') {
//       return {
//         icon: '📊',
//         gradient: 'linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)',
//         bgColor: '#f6f8fc'
//       };
//     } else {
//       return {
//         icon: '🔴',
//         gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
//         bgColor: '#fff5f7'
//       };
//     }
//   };

//   // Show edit modal
//   const showEditModal = (role) => {
//     console.log('Editing role:', role);

//     setEditingRole(role);
//     setIsEditModalOpen(true);
//     setActiveTab('general');

//     // Pre-fill form with existing role data
//     editForm.setFieldsValue({
//       roleName: role.name
//     });

//     // Handle permissions - could be old format (array of strings) or new format (array of objects)
//     let dashboardNames = [];
//     let configs = [];

//     if (Array.isArray(role.permissions)) {
//       role.permissions.forEach(perm => {
//         if (typeof perm === 'string') {
//           // Old format: just dashboard name
//           dashboardNames.push(perm);
//         } else if (typeof perm === 'object' && perm.dashboard_name) {
//           // New format: full object
//           dashboardNames.push(perm.dashboard_name);

//           // If it has report configurations and is historical, add to configs
//           if (perm.dashboard_type === 'historical reports' && perm.report_configurations) {
//             configs.push({
//               dashboard_name: perm.dashboard_name,
//               dashboard_id: perm.dashboard_id,
//               dashboard_type: perm.dashboard_type,
//               report_configurations: perm.report_configurations
//             });

//             // Fetch columns for this dashboard if not already fetched
//             if (perm.dashboard_id) {
//               fetchDashboardColumns(perm.dashboard_id);
//             }
//           }
//         }
//       });
//     }

//     editForm.setFieldsValue({
//       permissions: dashboardNames
//     });

//     setDashboardConfigurations(configs);
//   };

//   // Handle edit modal cancel
//   const handleEditCancel = () => {
//     setIsEditModalOpen(false);
//     setEditingRole(null);
//     editForm.resetFields();
//     setDashboardConfigurations([]);
//     setActiveTab('general');
//   };

//   // Handle update role
//   const handleUpdateRole = async (values) => {
//     if (!editingRole) return;

//     setLoading(true);

//     try {
//       const allDashboards = getAllDashboards();

//       // Get all selected dashboards
//       const selectedDashboards = allDashboards.filter(d =>
//         values.permissions.includes(d.dashboard_name)
//       );

//       // Prepare permissions with configurations
//       const permissions = selectedDashboards.map(dashboard => {
//         // Find configuration if it exists (only for historical reports)
//         const config = dashboardConfigurations.find(
//           dc => dc.dashboard_id === dashboard.dashboard_id
//         );

//         return {
//           dashboard_name: dashboard.dashboard_name,
//           dashboard_id: dashboard.dashboard_id,
//           dashboard_type: dashboard.dashboard_type,
//           report_configurations: config ? config.report_configurations.filter(
//             rc => rc.filter_by && rc.values
//           ) : []
//         };
//       });

//       console.log('Updating role with permissions:', permissions);

//       // Call backend API
//       const response = await axios.put(`/api/roles/${editingRole.role_id}`, {
//         role_name: values.roleName,
//         permissions: permissions,
//         updated_by: user.user_id
//       });

//       if (response.data.success) {
//         message.success('Role updated successfully!');
//         await fetchRoles();
//         setIsEditModalOpen(false);
//         setEditingRole(null);
//         editForm.resetFields();
//         setDashboardConfigurations([]);
//         setActiveTab('general');
//       }

//     } catch (error) {
//       console.error('Update role error:', error);

//       if (error.response?.data?.message) {
//         message.error(error.response.data.message);
//       } else if (error.response?.status === 409) {
//         message.error('Role with this name already exists!');
//       } else if (error.response?.status === 404) {
//         message.error('Role not found');
//       } else {
//         message.error('Failed to update role. Please try again.');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle dashboard selection change for EDIT modal
//   const handleEditDashboardSelectionChange = (selectedDashboardNames) => {
//     const allDashboards = getAllDashboards();

//     // Get full dashboard objects for selected dashboards
//     const selectedDashboards = allDashboards.filter(d =>
//       selectedDashboardNames.includes(d.dashboard_name)
//     );

//     // Create or update configurations ONLY for historical reports
//     const newConfigurations = selectedDashboards
//       .filter(dashboard => dashboard.dashboard_type === 'historical reports')
//       .map(dashboard => {
//         // Check if configuration already exists (from existing role data)
//         const existing = dashboardConfigurations.find(
//           dc => dc.dashboard_id === dashboard.dashboard_id
//         );

//         if (existing) {
//           return existing; // Keep existing configuration
//         } else {
//           // Fetch columns for this dashboard
//           fetchDashboardColumns(dashboard.dashboard_id);

//           // Create new configuration with empty filters
//           return {
//             dashboard_name: dashboard.dashboard_name,
//             dashboard_id: dashboard.dashboard_id,
//             dashboard_type: dashboard.dashboard_type,
//             report_configurations: []
//           };
//         }
//       });

//     setDashboardConfigurations(newConfigurations);
//   };

//   // Show delete confirmation modal
//   const showDeleteModal = (role) => {
//     // Check if role has assigned users
//     if (role.assignedUsers > 0) {
//       message.warning(`Cannot delete role "${role.name}". It has ${role.assignedUsers} assigned user(s).`);
//       return;
//     }

//     setRoleToDelete(role);
//     setIsDeleteModalOpen(true);
//   };

//   // Cancel delete
//   const handleDeleteCancel = () => {
//     setIsDeleteModalOpen(false);
//     setRoleToDelete(null);
//   };

//   // Delete role function
//   const handleDeleteRole = async () => {
//     if (!roleToDelete) return;

//     setDeleteLoading(true);

//     try {
//       const response = await axios.delete(`/api/roles/${roleToDelete.role_id}`, {
//         data: {
//           deleted_by: user.user_id
//         }
//       });

//       if (response.data.success) {
//         message.success(`Role "${roleToDelete.name}" deleted successfully!`);

//         // Remove role from local state
//         setRoles(roles.filter(role => role.id !== roleToDelete.id));

//         // Close modal
//         setIsDeleteModalOpen(false);
//         setRoleToDelete(null);

//         // Refresh roles list
//         await fetchRoles();
//       }

//     } catch (error) {
//       console.error('Delete role error:', error);

//       if (error.response?.data?.message) {
//         message.error(error.response.data.message);
//       } else if (error.response?.status === 400) {
//         message.error('Cannot delete role with assigned users');
//       } else if (error.response?.status === 404) {
//         message.error('Role not found or already deleted');
//       } else {
//         message.error('Failed to delete role. Please try again.');
//       }
//     } finally {
//       setDeleteLoading(false);
//     }
//   };


//   return (
//     <div className="page-container">
//       <div className="page-header">
//         <h2>Superset Roles Management</h2>
//         <button className="btn-primary" onClick={showCreateModal}>
//           + Add New Role
//         </button>
//       </div>

//       {/* REST OF YOUR JSX - KEEPING ALL MODALS AND UI EXACTLY THE SAME */}
//       {/* I'm keeping the rest of the component exactly as you had it */}
//       {/* Just the API calls have been updated to use authentication */}
      
//       {/* Roles Table */}
//       <div className="table-container">
//         {fetchingRoles ? (
//           <div style={{ textAlign: 'center', padding: '50px' }}>
//             <Spin size="large" />
//             <p style={{ marginTop: '20px', color: '#666' }}>Loading roles...</p>
//           </div>
//         ) : (
//           <>
//             <table className="data-table">
//               <thead>
//                 <tr>
//                   <th style={{ width: '180px' }}>Role Name</th>
//                   <th>Dashboard Permissions</th>
//                   <th style={{ width: '140px' }}>Created By</th>
//                   <th style={{ width: '120px' }}>Assigned Users</th>
//                   <th style={{ width: '120px' }}>Created Date</th>
//                   <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {roles.length === 0 ? (
//                   <tr>
//                     <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
//                       No roles found. Click "Add New Role" to create one.
//                     </td>
//                   </tr>
//                 ) : (
//                   roles.map(role => (
//                     <tr key={role.id}>
//                       <td>
//                         <span style={{
//                           fontWeight: '600',
//                           color: getRoleColor(role.name),
//                           fontSize: '1rem'
//                         }}>
//                           {role.name}
//                         </span>
//                       </td>
//                       <td>
//                         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
//                           {Array.isArray(role.permissions) && role.permissions.slice(0, 3).map((perm, idx) => (
//                             <Tag key={idx} color="blue">
//                               {typeof perm === 'string' ? perm : perm.dashboard_name}
//                             </Tag>
//                           ))}
//                           {Array.isArray(role.permissions) && role.permissions.length > 3 && (
//                             <Tag color="default">
//                               +{role.permissions.length - 3} more
//                             </Tag>
//                           )}
//                           {(!role.permissions || role.permissions.length === 0) && (
//                             <span style={{ color: '#999', fontSize: '0.9rem' }}>
//                               No permissions assigned
//                             </span>
//                           )}
//                         </div>
//                       </td>
//                       <td>
//                         <span style={{ color: '#555', fontSize: '0.95rem' }}>
//                           {getCreatorName(role.created_by)}
//                         </span>
//                       </td>
//                       <td>
//                         <span style={{
//                           display: 'inline-block',
//                           padding: '0.25rem 0.75rem',
//                           backgroundColor: role.assignedUsers > 0 ? '#e6f7ff' : '#f5f5f5',
//                           color: role.assignedUsers > 0 ? '#1890ff' : '#999',
//                           borderRadius: '12px',
//                           fontSize: '0.9rem',
//                           fontWeight: '500'
//                         }}>
//                           {role.assignedUsers} {role.assignedUsers === 1 ? 'user' : 'users'}
//                         </span>
//                       </td>
//                       <td>{new Date(role.created_at).toLocaleDateString()}</td>
//                       <td style={{ textAlign: 'center' }}>
//                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
//                           <Dropdown
//                             menu={{ items: getMenuItems(role) }}
//                             trigger={['click']}
//                             placement="bottomRight"
//                           >
//                             <Button
//                               type="text"
//                               icon={<MoreOutlined style={{ fontSize: '1.2rem' }} />}
//                               style={{ padding: '4px 8px' }}
//                             />
//                           </Dropdown>

//                           {role.assignedUsers > 0 && (
//                             <span
//                               title="Cannot delete - has assigned users"
//                               style={{
//                                 fontSize: "1rem",
//                                 color: "#fa1414a2",
//                                 opacity: 0.85,
//                                 display: "inline-flex",
//                                 alignItems: "center",
//                                 justifyContent: "center",
//                                 cursor: "help"
//                               }}
//                             >
//                               <RiLockFill />
//                             </span>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </>
//         )}
//       </div>

//       {/* ALL YOUR MODALS - Create, Edit, View, Delete - REMAIN EXACTLY THE SAME */}
//       {/* I'm keeping all the modal JSX identical to save space */}
//       {/* The only changes are in the API calling functions above */}
      
//       {/* ... rest of your modals code ... */}



//       {/* Create Role Modal */}
//       <Modal
//         title={
//           <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>
//             Create New Superset Role
//           </div>
//         }
//         open={isCreateModalOpen}
//         onCancel={handleCreateCancel}
//         footer={null}
//         width={1000}
//         destroyOnClose
//       >
//         <Tabs
//           activeKey={activeTab}
//           onChange={setActiveTab}
//           style={{ marginTop: '1rem' }}
//           type="card"
//         >
//           {/* General Tab */}
//           <TabPane
//             tab={
//               <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
//                 📋 General
//               </span>
//             }
//             key="general"
//           >
//             <Form
//               form={form}
//               layout="vertical"
//               onFinish={handleCreateRole}
//               autoComplete="off"
//               style={{ marginTop: '1rem' }}
//             >
//               <Form.Item
//                 label={<span style={{ fontSize: '1rem', fontWeight: '500' }}>Role Name</span>}
//                 name="roleName"
//                 rules={[
//                   { required: true, message: 'Please enter role name' },
//                   { min: 3, message: 'Role name must be at least 3 characters' },
//                   {
//                     pattern: /^[a-zA-Z\s]+$/,
//                     message: 'Role name can only contain letters and spaces'
//                   }
//                 ]}
//               >
//                 <Input
//                   placeholder="Enter superset role name (e.g., Data Analyst, Report Viewer)"
//                   size="large"
//                   style={{ fontSize: '1rem' }}
//                 />
//               </Form.Item>

//               <Form.Item
//                 label={
//                   <span style={{ fontSize: '1rem', fontWeight: '500' }}>
//                     Select Dashboards (Multi-select)
//                   </span>
//                 }
//                 name="permissions"
//                 rules={[
//                   { required: true, message: 'Please select at least one dashboard' }
//                 ]}
//               >
//                 <Select
//                   mode="multiple"
//                   placeholder={fetchingDashboards ? "Loading dashboards..." : "Select dashboards this role can access"}
//                   size="large"
//                   style={{ width: '100%' }}
//                   optionFilterProp="children"
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
//                   }
//                   maxTagCount="responsive"
//                   onChange={handleDashboardSelectionChange}
//                   loading={fetchingDashboards}
//                   disabled={fetchingDashboards}
//                 >
//                   {/* Historical Reports Group - From Superset API */}
//                   <OptGroup label="📊 Historical Reports (Superset)">
//                     {historicalDashboards.map(dashboard => (
//                       <Option key={dashboard.dashboard_id} value={dashboard.dashboard_name}>
//                         {dashboard.dashboard_name}
//                       </Option>
//                     ))}
//                   </OptGroup>

//                   {/* Live Reports Group - From Database */}
//                   <OptGroup label="🔴 Live Reports">
//                     {liveDashboards.map(dashboard => (
//                       <Option key={dashboard.dashboard_id} value={dashboard.dashboard_name}>
//                         {dashboard.dashboard_name}
//                       </Option>
//                     ))}
//                   </OptGroup>
//                 </Select>
//               </Form.Item>

//               <div style={{
//                 background: 'linear-gradient(135deg, #667eea15 0%, #ff8c42 100%)',
//                 padding: '1.2rem',
//                 borderRadius: '10px',
//                 marginBottom: '1rem',
//                 border: '1px solid #667eea30',
//                 boxShadow: '0 2px 8px rgba(102, 126, 234, 0.1)'
//               }}>
//                 <div style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6' }}>
//                   <strong style={{ color: '#ff6b35', fontSize: '1.05rem' }}>💡 Next Step:</strong>
//                   <br />
//                   If you selected <strong>Historical Reports</strong>, switch to the <strong>"Report Configurations"</strong> tab to set up custom filters.
//                   <br />
//                   <span style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>
//                     Note: Live Reports don't require filter configuration.
//                   </span>
//                 </div>
//               </div>
//             </Form>
//           </TabPane>

//           {/* Report Configurations Tab */}
//           <TabPane
//             tab={
//               <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
//                 ⚙️ Report Configurations
//                 {dashboardConfigurations.length > 0 && (
//                   <Tag color="blue" style={{ marginLeft: '0.5rem' }}>
//                     {dashboardConfigurations.length}
//                   </Tag>
//                 )}
//               </span>
//             }
//             key="configurations"
//           >
//             <div style={{
//               marginTop: '1rem',
//               paddingRight: '1.5rem'
//             }}>
//               {dashboardConfigurations.length === 0 ? (
//                 <Empty
//                   image={Empty.PRESENTED_IMAGE_SIMPLE}
//                   description={
//                     <div style={{ marginTop: '1rem' }}>
//                       <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>
//                         No Historical Reports Selected
//                       </p>
//                       <p style={{ color: '#999', fontSize: '0.95rem', marginBottom: '0.3rem' }}>
//                         Please select at least one <strong>Historical Report</strong> in the "General" tab
//                       </p>
//                       <p style={{ color: '#bbb', fontSize: '0.85rem', fontStyle: 'italic' }}>
//                         Live Reports don't require filter configurations
//                       </p>
//                     </div>
//                   }
//                   style={{
//                     padding: '4rem 2rem',
//                     background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
//                     borderRadius: '12px',
//                     border: '2px dashed #d9d9d9'
//                   }}
//                 />
//               ) : (
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
//                   {dashboardConfigurations.map((dashboardConfig) => {
//                     const style = getDashboardStyle(dashboardConfig.dashboard_type);
//                     const columns = getAvailableColumns(dashboardConfig.dashboard_id);
//                     const isLoadingColumns = loadingColumns[dashboardConfig.dashboard_id];

//                     return (
//                       <div
//                         key={dashboardConfig.dashboard_id}
//                         style={{
//                           background: '#fff',
//                           borderRadius: '12px',
//                           overflow: 'hidden',
//                           boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
//                           border: '1px solid #e8e8e8'
//                         }}
//                       >
//                         {/* Dashboard Header */}
//                         <div style={{
//                           background: style.gradient,
//                           padding: '1rem 1.5rem',
//                           display: 'flex',
//                           justifyContent: 'space-between',
//                           alignItems: 'center'
//                         }}>
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
//                             <div style={{
//                               fontSize: '1.5rem',
//                               background: 'rgba(255,255,255,0.25)',
//                               width: '40px',
//                               height: '40px',
//                               borderRadius: '8px',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               backdropFilter: 'blur(10px)'
//                             }}>
//                               {style.icon}
//                             </div>
//                             <div>
//                               <div style={{
//                                 fontSize: '1.1rem',
//                                 fontWeight: '600',
//                                 color: '#fff',
//                                 textShadow: '0 1px 2px rgba(0,0,0,0.1)'
//                               }}>
//                                 {dashboardConfig.dashboard_name}
//                               </div>
//                               <div style={{
//                                 fontSize: '0.8rem',
//                                 color: 'rgba(255,255,255,0.85)',
//                                 marginTop: '0.15rem'
//                               }}>
//                                 {dashboardConfig.report_configurations.length} Filter(s)
//                               </div>
//                             </div>
//                           </div>
//                           <Button
//                             type="default"
//                             size="middle"
//                             icon={<PlusOutlined />}
//                             onClick={() => addFilterRow(dashboardConfig.dashboard_id)}
//                             style={{
//                               background: 'rgba(255,255,255,0.95)',
//                               border: 'none',
//                               fontWeight: '600',
//                               height: '36px',
//                               borderRadius: '8px',
//                               fontSize: '0.9rem'
//                             }}
//                           >
//                             Add Filter
//                           </Button>
//                         </div>

//                         {/* Filters Container */}
//                         <div style={{ padding: '1.5rem' }}>
//                           {dashboardConfig.report_configurations.length === 0 ? (
//                             <div style={{
//                               textAlign: 'center',
//                               padding: '2rem',
//                               background: style.bgColor,
//                               borderRadius: '8px',
//                               border: `1px dashed ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}40`
//                             }}>
//                               <FilterOutlined style={{ fontSize: '2rem', color: '#ccc', marginBottom: '0.75rem' }} />
//                               <p style={{ fontSize: '0.95rem', color: '#888', margin: 0 }}>
//                                 No filters configured. Click "Add Filter" to create one.
//                               </p>
//                             </div>
//                           ) : (
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
//                               {dashboardConfig.report_configurations.map((config, index) => (
//                                 <div
//                                   key={index}
//                                   style={{
//                                     background: style.bgColor,
//                                     padding: '1rem',
//                                     borderRadius: '8px',
//                                     border: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`,
//                                     position: 'relative'
//                                   }}
//                                 >
//                                   {/* Filter Number Badge */}
//                                   <div style={{
//                                     position: 'absolute',
//                                     top: '-10px',
//                                     left: '15px',
//                                     background: style.gradient,
//                                     color: '#fff',
//                                     width: '28px',
//                                     height: '28px',
//                                     borderRadius: '50%',
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     justifyContent: 'center',
//                                     fontWeight: '700',
//                                     fontSize: '0.85rem',
//                                     boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
//                                   }}>
//                                     {index + 1}
//                                   </div>

//                                   <div style={{
//                                     display: 'flex',
//                                     gap: '1rem',
//                                     alignItems: 'flex-start',
//                                     marginTop: '0.5rem'
//                                   }}>
//                                     {/* Filter By Dropdown */}
//                                     <div style={{ flex: '0 0 220px' }}>
//                                       <label style={{
//                                         display: 'block',
//                                         marginBottom: '0.5rem',
//                                         fontSize: '0.8rem',
//                                         fontWeight: '600',
//                                         color: '#555',
//                                         textTransform: 'uppercase',
//                                         letterSpacing: '0.3px'
//                                       }}>
//                                         <FilterOutlined style={{ marginRight: '0.4rem', fontSize: '0.75rem' }} />
//                                         Filter By
//                                       </label>
//                                       <Select
//                                         placeholder={isLoadingColumns ? "Loading columns..." : "Select column"}
//                                         size="middle"
//                                         style={{ width: '100%' }}
//                                         value={config.filter_by || undefined}
//                                         onChange={(value) =>
//                                           updateFilter(dashboardConfig.dashboard_id, index, 'filter_by', value)
//                                         }
//                                         loading={isLoadingColumns}
//                                         disabled={isLoadingColumns}
//                                         notFoundContent={isLoadingColumns ? <Spin size="small" /> : "No columns available"}
//                                       >
//                                         {columns.map(col => (
//                                           <Option key={col} value={col}>
//                                             {col}
//                                           </Option>
//                                         ))}
//                                       </Select>
//                                     </div>

//                                     {/* Values Input */}
//                                     <div style={{ flex: '1' }}>
//                                       <label style={{
//                                         display: 'block',
//                                         marginBottom: '0.5rem',
//                                         fontSize: '0.8rem',
//                                         fontWeight: '600',
//                                         color: '#555',
//                                         textTransform: 'uppercase',
//                                         letterSpacing: '0.3px'
//                                       }}>
//                                         Values
//                                       </label>
//                                       <Input
//                                         placeholder="e.g., North, South, East, West"
//                                         size="middle"
//                                         value={config.values}
//                                         onChange={(e) =>
//                                           updateFilter(dashboardConfig.dashboard_id, index, 'values', e.target.value)
//                                         }
//                                       />
//                                       <div style={{
//                                         fontSize: '0.75rem',
//                                         color: '#999',
//                                         marginTop: '0.35rem',
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                         gap: '0.3rem'
//                                       }}>
//                                         💡 <span style={{ fontStyle: 'italic' }}>Tip: Separate multiple values with commas</span>
//                                       </div>
//                                     </div>

//                                     {/* Delete Button */}
//                                     <div style={{ flex: '0 0 auto', paddingTop: '1.65rem' }}>
//                                       <Button
//                                         danger
//                                         type="primary"
//                                         icon={<CloseCircleOutlined />}
//                                         onClick={() => removeFilterRow(dashboardConfig.dashboard_id, index)}
//                                         size="middle"
//                                         style={{
//                                           height: '32px',
//                                           borderRadius: '6px',
//                                           fontWeight: '600',
//                                           fontSize: '0.85rem'
//                                         }}
//                                       >
//                                         Remove
//                                       </Button>
//                                     </div>
//                                   </div>
//                                 </div>
//                               ))}
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </TabPane>
//         </Tabs>

//         {/* Footer Buttons */}
//         <div style={{
//           marginTop: '2rem',
//           paddingTop: '1.5rem',
//           borderTop: '2px solid #f0f0f0',
//           display: 'flex',
//           gap: '15px',
//           justifyContent: 'flex-end',
//           background: 'linear-gradient(to top, #fafafa, #fff)'
//         }}>
//           <Button
//             onClick={handleCreateCancel}
//             size="large"
//             style={{
//               height: '45px',
//               borderRadius: '10px',
//               fontWeight: '600',
//               minWidth: '120px'
//             }}
//           >
//             Cancel
//           </Button>
//           <Button
//             type="primary"
//             onClick={() => form.submit()}
//             loading={loading}
//             size="large"
//             style={{
//               height: '45px',
//               borderRadius: '10px',
//               fontWeight: '600',
//               minWidth: '120px',
//               background: 'linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)',
//               border: 'none',
//               boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
//             }}
//           >
//             Create Role
//           </Button>
//         </div>
//       </Modal>
//       {/* View Role Details Modal */}
//       <Modal
//         title={
//           <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>
//             {/* Role Configuration: {selectedRole?.name} */}
//           </div>
//         }
//         open={isViewModalOpen}
//         onCancel={handleViewCancel}
//         footer={
//           <Button type="primary" onClick={handleViewCancel} size="large">
//             Close
//           </Button>
//         }
//         width={800}
//       >
//         {selectedRole && (
//           <div style={{ padding: '1rem 0' }}>
//             {/* Role Name */}
//             <div style={{ marginBottom: '1.5rem' }}>
//               <div style={{
//                 fontSize: '0.9rem',
//                 color: '#999',
//                 marginBottom: '0.5rem',
//                 textTransform: 'uppercase',
//                 fontWeight: '600',
//                 letterSpacing: '0.5px'
//               }}>
//                 Role Name
//               </div>
//               <div style={{
//                 fontSize: '1.4rem',
//                 fontWeight: '600',
//                 color: getRoleColor(selectedRole.name)
//               }}>
//                 {selectedRole.name}
//               </div>
//             </div>

//             {/* Basic Info Grid */}
//             <div style={{
//               display: 'grid',
//               gridTemplateColumns: '1fr 1fr 1fr',
//               gap: '1.5rem',
//               marginBottom: '2rem',
//               padding: '1.5rem',
//               background: '#f8f9fa',
//               borderRadius: '10px'
//             }}>
//               <div>
//                 <div style={{
//                   fontSize: '0.85rem',
//                   color: '#999',
//                   marginBottom: '0.5rem',
//                   textTransform: 'uppercase',
//                   fontWeight: '600'
//                 }}>
//                   Created By
//                 </div>
//                 <div style={{ fontSize: '1rem', color: '#333', fontWeight: '500' }}>
//                   {getCreatorName(selectedRole.created_by)}
//                 </div>
//               </div>

//               <div>
//                 <div style={{
//                   fontSize: '0.85rem',
//                   color: '#999',
//                   marginBottom: '0.5rem',
//                   textTransform: 'uppercase',
//                   fontWeight: '600'
//                 }}>
//                   Assigned Users
//                 </div>
//                 <div style={{ fontSize: '1rem', color: '#333', fontWeight: '500' }}>
//                   {selectedRole.assignedUsers} {selectedRole.assignedUsers === 1 ? 'user' : 'users'}
//                 </div>
//               </div>

//               <div>
//                 <div style={{
//                   fontSize: '0.85rem',
//                   color: '#999',
//                   marginBottom: '0.5rem',
//                   textTransform: 'uppercase',
//                   fontWeight: '600'
//                 }}>
//                   Created Date
//                 </div>
//                 <div style={{ fontSize: '1rem', color: '#333', fontWeight: '500' }}>
//                   {new Date(selectedRole.created_at).toLocaleDateString()}
//                 </div>
//               </div>
//             </div>

//             {/* Dashboard Permissions Section */}
//             <div>
//               <div style={{
//                 fontSize: '1.1rem',
//                 color: '#333',
//                 marginBottom: '1rem',
//                 fontWeight: '600',
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '0.5rem'
//               }}>
//                 📊 Dashboard Permissions
//                 <Tag color="blue" style={{ marginLeft: '0.5rem' }}>
//                   {Array.isArray(selectedRole.permissions) ? selectedRole.permissions.length : 0}
//                 </Tag>
//               </div>

//               {(!selectedRole.permissions || selectedRole.permissions.length === 0) ? (
//                 <div style={{
//                   textAlign: 'center',
//                   padding: '3rem',
//                   color: '#999',
//                   background: '#f5f5f5',
//                   borderRadius: '10px',
//                   border: '2px dashed #ddd'
//                 }}>
//                   <FilterOutlined style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#ccc' }} />
//                   <p style={{ margin: 0, fontSize: '1rem' }}>No dashboard permissions assigned</p>
//                 </div>
//               ) : (
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
//                   {Array.isArray(selectedRole.permissions) && selectedRole.permissions.map((permission, index) => {
//                     const dashboardName = typeof permission === 'string' ? permission : permission.dashboard_name;
//                     const dashboardType = typeof permission === 'object' ? permission.dashboard_type : 'historical reports';
//                     const reportConfigs = typeof permission === 'object' ? permission.report_configurations : [];
//                     const style = getDashboardStyle(dashboardType);

//                     return (
//                       <div
//                         key={index}
//                         style={{
//                           background: '#fff',
//                           borderRadius: '10px',
//                           overflow: 'hidden',
//                           border: '1px solid #e8e8e8',
//                           boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
//                         }}
//                       >
//                         {/* Dashboard Header */}
//                         <div style={{
//                           background: style.gradient,
//                           padding: '1rem 1.25rem',
//                           display: 'flex',
//                           alignItems: 'center',
//                           gap: '0.75rem'
//                         }}>
//                           <div style={{
//                             fontSize: '1.5rem',
//                             background: 'rgba(255,255,255,0.25)',
//                             width: '40px',
//                             height: '40px',
//                             borderRadius: '8px',
//                             display: 'flex',
//                             alignItems: 'center',
//                             justifyContent: 'center',
//                             backdropFilter: 'blur(10px)'
//                           }}>
//                             {style.icon}
//                           </div>
//                           <div style={{ flex: 1 }}>
//                             <div style={{
//                               fontSize: '1.1rem',
//                               fontWeight: '600',
//                               color: '#fff',
//                               textShadow: '0 1px 2px rgba(0,0,0,0.1)'
//                             }}>
//                               {dashboardName}
//                             </div>
//                             <div style={{
//                               fontSize: '0.8rem',
//                               color: 'rgba(255,255,255,0.85)',
//                               marginTop: '0.2rem',
//                               textTransform: 'capitalize'
//                             }}>
//                               {dashboardType}
//                             </div>
//                           </div>
//                           {reportConfigs && reportConfigs.length > 0 && (
//                             <Tag
//                               color="default"
//                               style={{
//                                 background: 'rgba(255,255,255,0.9)',
//                                 border: 'none',
//                                 fontWeight: '600'
//                               }}
//                             >
//                               {reportConfigs.length} {reportConfigs.length === 1 ? 'Filter' : 'Filters'}
//                             </Tag>
//                           )}
//                         </div>

//                         {/* Report Configurations */}
//                         {reportConfigs && reportConfigs.length > 0 && (
//                           <div style={{ padding: '1.25rem' }}>
//                             <div style={{
//                               fontSize: '0.9rem',
//                               color: '#666',
//                               marginBottom: '1rem',
//                               fontWeight: '600',
//                               textTransform: 'uppercase',
//                               letterSpacing: '0.5px'
//                             }}>
//                               <FilterOutlined style={{ marginRight: '0.5rem' }} />
//                               Report Filters
//                             </div>
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
//                               {reportConfigs.map((config, configIndex) => (
//                                 <div
//                                   key={configIndex}
//                                   style={{
//                                     background: style.bgColor,
//                                     padding: '1rem',
//                                     borderRadius: '8px',
//                                     border: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`,
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     gap: '1rem'
//                                   }}
//                                 >
//                                   <div style={{
//                                     background: style.gradient,
//                                     color: '#fff',
//                                     width: '28px',
//                                     height: '28px',
//                                     borderRadius: '50%',
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     justifyContent: 'center',
//                                     fontWeight: '700',
//                                     fontSize: '0.85rem',
//                                     flexShrink: 0
//                                   }}>
//                                     {configIndex + 1}
//                                   </div>
//                                   <div style={{ flex: 1 }}>
//                                     <div style={{
//                                       fontSize: '0.85rem',
//                                       color: '#666',
//                                       marginBottom: '0.3rem',
//                                       fontWeight: '600'
//                                     }}>
//                                       Filter By:
//                                     </div>
//                                     <div style={{
//                                       fontSize: '1rem',
//                                       color: '#333',
//                                       fontWeight: '600'
//                                     }}>
//                                       {config.filter_by}
//                                     </div>
//                                   </div>
//                                   <div style={{ flex: 2 }}>
//                                     <div style={{
//                                       fontSize: '0.85rem',
//                                       color: '#666',
//                                       marginBottom: '0.3rem',
//                                       fontWeight: '600'
//                                     }}>
//                                       Values:
//                                     </div>
//                                     <div style={{
//                                       fontSize: '0.95rem',
//                                       color: '#555',
//                                       background: '#fff',
//                                       padding: '0.5rem 0.75rem',
//                                       borderRadius: '6px',
//                                       border: '1px solid #e0e0e0'
//                                     }}>
//                                       {config.values}
//                                     </div>
//                                   </div>
//                                 </div>
//                               ))}
//                             </div>
//                           </div>
//                         )}

//                         {/* No Filters Message */}
//                         {(!reportConfigs || reportConfigs.length === 0) && dashboardType === 'historical reports' && (
//                           <div style={{
//                             padding: '1.5rem',
//                             textAlign: 'center',
//                             color: '#999',
//                             fontSize: '0.9rem',
//                             background: style.bgColor,
//                             borderTop: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`
//                           }}>
//                             No report filters configured for this dashboard
//                           </div>
//                         )}
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </Modal>


//       {/* Edit Role Modal */}
//       <Modal
//         title={
//           <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>
//             Edit Superset Role
//           </div>
//         }
//         open={isEditModalOpen}
//         onCancel={handleEditCancel}
//         footer={null}
//         width={1000}
//         destroyOnClose
//       >
//         <Tabs
//           activeKey={activeTab}
//           onChange={setActiveTab}
//           style={{ marginTop: '1rem' }}
//           type="card"
//         >
//           {/* General Tab */}
//           <TabPane
//             tab={
//               <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
//                 📋 General
//               </span>
//             }
//             key="general"
//           >
//             <Form
//               form={editForm}
//               layout="vertical"
//               onFinish={handleUpdateRole}
//               autoComplete="off"
//               style={{ marginTop: '1rem' }}
//             >
//               <Form.Item
//                 label={<span style={{ fontSize: '1rem', fontWeight: '500' }}>Role Name</span>}
//                 name="roleName"
//                 rules={[
//                   { required: true, message: 'Please enter role name' },
//                   { min: 3, message: 'Role name must be at least 3 characters' },
//                   {
//                     pattern: /^[a-zA-Z\s]+$/,
//                     message: 'Role name can only contain letters and spaces'
//                   }
//                 ]}
//               >
//                 <Input
//                   placeholder="Enter superset role name (e.g., Data Analyst, Report Viewer)"
//                   size="large"
//                   style={{ fontSize: '1rem' }}
//                 />
//               </Form.Item>

//               <Form.Item
//                 label={
//                   <span style={{ fontSize: '1rem', fontWeight: '500' }}>
//                     Select Dashboards (Multi-select)
//                   </span>
//                 }
//                 name="permissions"
//                 rules={[
//                   { required: true, message: 'Please select at least one dashboard' }
//                 ]}
//               >
//                 <Select
//                   mode="multiple"
//                   placeholder={fetchingDashboards ? "Loading dashboards..." : "Select dashboards this role can access"}
//                   size="large"
//                   style={{ width: '100%' }}
//                   optionFilterProp="children"
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
//                   }
//                   maxTagCount="responsive"
//                   onChange={handleEditDashboardSelectionChange}
//                   loading={fetchingDashboards}
//                   disabled={fetchingDashboards}
//                 >
//                   {/* Historical Reports Group - From Superset API */}
//                   <OptGroup label="📊 Historical Reports (Superset)">
//                     {historicalDashboards.map(dashboard => (
//                       <Option key={dashboard.dashboard_id} value={dashboard.dashboard_name}>
//                         {dashboard.dashboard_name}
//                       </Option>
//                     ))}
//                   </OptGroup>

//                   {/* Live Reports Group - From Database */}
//                   <OptGroup label="🔴 Live Reports">
//                     {liveDashboards.map(dashboard => (
//                       <Option key={dashboard.dashboard_id} value={dashboard.dashboard_name}>
//                         {dashboard.dashboard_name}
//                       </Option>
//                     ))}
//                   </OptGroup>
//                 </Select>
//               </Form.Item>

//               <div style={{
//                 background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
//                 padding: '1.2rem',
//                 borderRadius: '10px',
//                 marginBottom: '1rem',
//                 border: '1px solid #667eea30',
//                 boxShadow: '0 2px 8px rgba(102, 126, 234, 0.1)'
//               }}>
//                 <div style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6' }}>
//                   <strong style={{ color: '#ff6b35', fontSize: '1.05rem' }}>💡 Next Step:</strong>
//                   <br />
//                   If you selected <strong>Historical Reports</strong>, switch to the <strong>"Report Configurations"</strong> tab to set up custom filters.
//                   <br />
//                   <span style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>
//                     Note: Live Reports don't require filter configuration.
//                   </span>
//                 </div>
//               </div>
//             </Form>
//           </TabPane>

//           {/* Report Configurations Tab - SAME AS CREATE MODAL */}
//           <TabPane
//             tab={
//               <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
//                 ⚙️ Report Configurations
//                 {dashboardConfigurations.length > 0 && (
//                   <Tag color="blue" style={{ marginLeft: '0.5rem' }}>
//                     {dashboardConfigurations.length}
//                   </Tag>
//                 )}
//               </span>
//             }
//             key="configurations"
//           >
//             <div style={{
//               marginTop: '1rem',
//               paddingRight: '1.5rem'
//             }}>
//               {dashboardConfigurations.length === 0 ? (
//                 <Empty
//                   image={Empty.PRESENTED_IMAGE_SIMPLE}
//                   description={
//                     <div style={{ marginTop: '1rem' }}>
//                       <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>
//                         No Historical Reports Selected
//                       </p>
//                       <p style={{ color: '#999', fontSize: '0.95rem', marginBottom: '0.3rem' }}>
//                         Please select at least one <strong>Historical Report</strong> in the "General" tab
//                       </p>
//                       <p style={{ color: '#bbb', fontSize: '0.85rem', fontStyle: 'italic' }}>
//                         Live Reports don't require filter configurations
//                       </p>
//                     </div>
//                   }
//                   style={{
//                     padding: '4rem 2rem',
//                     background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
//                     borderRadius: '12px',
//                     border: '2px dashed #d9d9d9'
//                   }}
//                 />
//               ) : (
//                 <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
//                   {dashboardConfigurations.map((dashboardConfig) => {
//                     const style = getDashboardStyle(dashboardConfig.dashboard_type);
//                     const columns = getAvailableColumns(dashboardConfig.dashboard_id);
//                     const isLoadingColumns = loadingColumns[dashboardConfig.dashboard_id];

//                     return (
//                       <div
//                         key={dashboardConfig.dashboard_id}
//                         style={{
//                           background: '#fff',
//                           borderRadius: '12px',
//                           overflow: 'hidden',
//                           boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
//                           border: '1px solid #e8e8e8'
//                         }}
//                       >
//                         {/* Dashboard Header */}
//                         <div style={{
//                           background: style.gradient,
//                           padding: '1rem 1.5rem',
//                           display: 'flex',
//                           justifyContent: 'space-between',
//                           alignItems: 'center'
//                         }}>
//                           <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
//                             <div style={{
//                               fontSize: '1.5rem',
//                               background: 'rgba(255,255,255,0.25)',
//                               width: '40px',
//                               height: '40px',
//                               borderRadius: '8px',
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               backdropFilter: 'blur(10px)'
//                             }}>
//                               {style.icon}
//                             </div>
//                             <div>
//                               <div style={{
//                                 fontSize: '1.1rem',
//                                 fontWeight: '600',
//                                 color: '#fff',
//                                 textShadow: '0 1px 2px rgba(0,0,0,0.1)'
//                               }}>
//                                 {dashboardConfig.dashboard_name}
//                               </div>
//                               <div style={{
//                                 fontSize: '0.8rem',
//                                 color: 'rgba(255,255,255,0.85)',
//                                 marginTop: '0.15rem'
//                               }}>
//                                 {dashboardConfig.report_configurations.length} Filter(s)
//                               </div>
//                             </div>
//                           </div>
//                           <Button
//                             type="default"
//                             size="middle"
//                             icon={<PlusOutlined />}
//                             onClick={() => addFilterRow(dashboardConfig.dashboard_id)}
//                             style={{
//                               background: 'rgba(255,255,255,0.95)',
//                               border: 'none',
//                               fontWeight: '600',
//                               height: '36px',
//                               borderRadius: '8px',
//                               fontSize: '0.9rem'
//                             }}
//                           >
//                             Add Filter
//                           </Button>
//                         </div>

//                         {/* Filters Container - SAME AS CREATE MODAL */}
//                         <div style={{ padding: '1.5rem' }}>
//                           {dashboardConfig.report_configurations.length === 0 ? (
//                             <div style={{
//                               textAlign: 'center',
//                               padding: '2rem',
//                               background: style.bgColor,
//                               borderRadius: '8px',
//                               border: `1px dashed ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}40`
//                             }}>
//                               <FilterOutlined style={{ fontSize: '2rem', color: '#ccc', marginBottom: '0.75rem' }} />
//                               <p style={{ fontSize: '0.95rem', color: '#888', margin: 0 }}>
//                                 No filters configured. Click "Add Filter" to create one.
//                               </p>
//                             </div>
//                           ) : (
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
//                               {dashboardConfig.report_configurations.map((config, index) => (
//                                 <div
//                                   key={index}
//                                   style={{
//                                     background: style.bgColor,
//                                     padding: '1rem',
//                                     borderRadius: '8px',
//                                     border: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`,
//                                     position: 'relative'
//                                   }}
//                                 >
//                                   {/* Filter Number Badge */}
//                                   <div style={{
//                                     position: 'absolute',
//                                     top: '-10px',
//                                     left: '15px',
//                                     background: style.gradient,
//                                     color: '#fff',
//                                     width: '28px',
//                                     height: '28px',
//                                     borderRadius: '50%',
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     justifyContent: 'center',
//                                     fontWeight: '700',
//                                     fontSize: '0.85rem',
//                                     boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
//                                   }}>
//                                     {index + 1}
//                                   </div>

//                                   <div style={{
//                                     display: 'flex',
//                                     gap: '1rem',
//                                     alignItems: 'flex-start',
//                                     marginTop: '0.5rem'
//                                   }}>
//                                     {/* Filter By Dropdown */}
//                                     <div style={{ flex: '0 0 220px' }}>
//                                       <label style={{
//                                         display: 'block',
//                                         marginBottom: '0.5rem',
//                                         fontSize: '0.8rem',
//                                         fontWeight: '600',
//                                         color: '#555',
//                                         textTransform: 'uppercase',
//                                         letterSpacing: '0.3px'
//                                       }}>
//                                         <FilterOutlined style={{ marginRight: '0.4rem', fontSize: '0.75rem' }} />
//                                         Filter By
//                                       </label>
//                                       <Select
//                                         placeholder={isLoadingColumns ? "Loading columns..." : "Select column"}
//                                         size="middle"
//                                         style={{ width: '100%' }}
//                                         value={config.filter_by || undefined}
//                                         onChange={(value) =>
//                                           updateFilter(dashboardConfig.dashboard_id, index, 'filter_by', value)
//                                         }
//                                         loading={isLoadingColumns}
//                                         disabled={isLoadingColumns}
//                                         notFoundContent={isLoadingColumns ? <Spin size="small" /> : "No columns available"}
//                                       >
//                                         {columns.map(col => (
//                                           <Option key={col} value={col}>
//                                             {col}
//                                           </Option>
//                                         ))}
//                                       </Select>
//                                     </div>

//                                     {/* Values Input */}
//                                     <div style={{ flex: '1' }}>
//                                       <label style={{
//                                         display: 'block',
//                                         marginBottom: '0.5rem',
//                                         fontSize: '0.8rem',
//                                         fontWeight: '600',
//                                         color: '#555',
//                                         textTransform: 'uppercase',
//                                         letterSpacing: '0.3px'
//                                       }}>
//                                         Values
//                                       </label>
//                                       <Input
//                                         placeholder="e.g., North, South, East, West"
//                                         size="middle"
//                                         value={config.values}
//                                         onChange={(e) =>
//                                           updateFilter(dashboardConfig.dashboard_id, index, 'values', e.target.value)
//                                         }
//                                       />
//                                       <div style={{
//                                         fontSize: '0.75rem',
//                                         color: '#999',
//                                         marginTop: '0.35rem',
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                         gap: '0.3rem'
//                                       }}>
//                                         💡 <span style={{ fontStyle: 'italic' }}>Tip: Separate multiple values with commas</span>
//                                       </div>
//                                     </div>

//                                     {/* Delete Button */}
//                                     <div style={{ flex: '0 0 auto', paddingTop: '1.65rem' }}>
//                                       <Button
//                                         danger
//                                         type="primary"
//                                         icon={<CloseCircleOutlined />}
//                                         onClick={() => removeFilterRow(dashboardConfig.dashboard_id, index)}
//                                         size="middle"
//                                         style={{
//                                           height: '32px',
//                                           borderRadius: '6px',
//                                           fontWeight: '600',
//                                           fontSize: '0.85rem'
//                                         }}
//                                       >
//                                         Remove
//                                       </Button>
//                                     </div>
//                                   </div>
//                                 </div>
//                               ))}
//                             </div>
//                           )}
//                         </div>
//                       </div>
//                     );
//                   })}
//                 </div>
//               )}
//             </div>
//           </TabPane>
//         </Tabs>

//         {/* Footer Buttons */}
//         <div style={{
//           marginTop: '2rem',
//           paddingTop: '1.5rem',
//           borderTop: '2px solid #f0f0f0',
//           display: 'flex',
//           gap: '15px',
//           justifyContent: 'flex-end',
//           background: 'linear-gradient(to top, #fafafa, #fff)'
//         }}>
//           <Button
//             onClick={handleEditCancel}
//             size="large"
//             style={{
//               height: '45px',
//               borderRadius: '10px',
//               fontWeight: '600',
//               minWidth: '120px'
//             }}
//           >
//             Cancel
//           </Button>
//           <Button
//             type="primary"
//             onClick={() => editForm.submit()}
//             loading={loading}
//             size="large"
//             style={{
//               height: '45px',
//               borderRadius: '10px',
//               fontWeight: '600',
//               minWidth: '120px',
//               background: 'linear-gradient(135deg, #667eea 0%, #ff8c42 100%)',
//               border: 'none',
//               boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
//             }}
//           >
//             Update Role
//           </Button>
//         </div>
//       </Modal>

// {/* Delete Confirmation Modal */}
// <Modal
//   title={
//     <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
//       <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '22px' }} />
//       <span>Delete Role</span>
//     </div>
//   }
//   open={isDeleteModalOpen}
//   onCancel={handleDeleteCancel}
//   width={550}
//   footer={[
//     <Button key="cancel" size="large" onClick={handleDeleteCancel}>
//       Cancel
//     </Button>,
//     <Button
//       key="delete"
//       danger
//       size="large"
//       loading={deleteLoading}
//       onClick={handleDeleteRole}
//     >
//       Delete
//     </Button>
//   ]}
// >
//   {roleToDelete && (
//     <div style={{ padding: '10px 0' }}>
//       <p style={{ fontSize: '1.05rem', marginBottom: '1rem', color: '#333' }}>
//         Are you sure you want to delete the role <strong style={{ color: '#ff4d4f' }}>"{roleToDelete.name}"</strong>?
//       </p>
      
//       {/* Role Information */}
//       {/* <div style={{
//         background: '#f8f9fa',
//         padding: '1rem',
//         borderRadius: '8px',
//         marginBottom: '1rem',
//         border: '1px solid #e9ecef'
//       }}>
//         <div style={{ marginBottom: '0.75rem' }}>
//           <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>
//             Role Name
//           </div>
//           <div style={{ fontSize: '1rem', fontWeight: '600', color: '#333' }}>
//             {roleToDelete.name}
//           </div>
//         </div>
        
//         <div style={{ marginBottom: '0.75rem' }}>
//           <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>
//             Assigned Users
//           </div>
//           <div style={{ fontSize: '1rem', fontWeight: '600', color: '#28a745' }}>
//             {roleToDelete.assignedUsers} {roleToDelete.assignedUsers === 1 ? 'user' : 'users'}
//           </div>
//         </div>
        
//         <div>
//           <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>
//             Dashboard Permissions
//           </div>
//           <div style={{ fontSize: '1rem', fontWeight: '600', color: '#333' }}>
//             {Array.isArray(roleToDelete.permissions) ? roleToDelete.permissions.length : 0} {Array.isArray(roleToDelete.permissions) && roleToDelete.permissions.length === 1 ? 'dashboard' : 'dashboards'}
//           </div>
//         </div>
//       </div> */}

//       {/* Warning Message */}
//       <div style={{ 
//         background: '#fff2f0',
//         padding: '12px', 
//         borderRadius: '6px',
//         border: '1px solid #ffccc7',
//         marginBottom: '1rem'
//       }}>
//         <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
//           <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '16px', marginTop: '2px' }} />
//           <div>
//             <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#d32f2f', marginBottom: '4px' }}>
//               This action cannot be undone
//             </div>
//             <div style={{ fontSize: '0.85rem', color: '#666', lineHeight: '1.4' }}>
//               The role will be permanently removed. All dashboard permissions and report configurations will be deleted.
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Additional Info */}
//       {roleToDelete.assignedUsers === 0 && (
//         <div style={{ 
//           fontSize: '0.8rem', 
//           color: '#666',
//           fontStyle: 'italic',
//           padding: '8px 10px',
//           background: '#e6f7ff',
//           borderRadius: '4px',
//           borderLeft: '3px solid #1890ff'
//         }}>
//           💡 This role has no assigned users and can be safely deleted.
//         </div>
//       )}
//     </div>
//   )}
// </Modal>

      
//     </div>
//   );
// }

// export default CreateRolesPage;



import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, message, Tag, Dropdown, Spin, Tabs, Card, Empty } from 'antd';
import { MoreOutlined, EyeOutlined, PlusOutlined, DeleteOutlined, FilterOutlined, CloseCircleOutlined, EditOutlined,  ExclamationCircleOutlined  } from '@ant-design/icons';
import 'antd/dist/reset.css';
import axios from 'axios';
import { RiLockFill } from 'react-icons/ri';
import { getSupersetAccessToken, SUPERSET_CONFIG } from '../../services/supersetService';


const { Option, OptGroup } = Select;
const { TabPane } = Tabs;
// ✅ Generates a unique key for dashboards
const getDashboardKey = (dashboard) => {
  const key = `${dashboard.dashboard_type}-${dashboard.dashboard_id}`;
  console.log("🔑 Dashboard key:", key);
  return key;
};

function CreateRolesPage({ user }) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [fetchingRoles, setFetchingRoles] = useState(true);
  const [historicalDashboards, setHistoricalDashboards] = useState([]);
  const [liveDashboards, setLiveDashboards] = useState([]);
  const [fetchingDashboards, setFetchingDashboards] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [editForm] = Form.useForm();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Dashboard configurations: array of { dashboard_name, dashboard_id, report_configurations }
  const [dashboardConfigurations, setDashboardConfigurations] = useState([]);

  // Store columns for each dashboard
  const [dashboardColumns, setDashboardColumns] = useState({});
  const [loadingColumns, setLoadingColumns] = useState({});

  // Fetch roles on component mount
  useEffect(() => {
    fetchRoles();
    fetchHistoricalDashboardsFromSuperset();
    // fetchLiveDashboardsFromDatabase();
    fetchLiveDashboardsFromGrafana();

  }, []);

  // Fetch roles from API
  const fetchRoles = async () => {
    setFetchingRoles(true);
    try {
      const response = await axios.get('/api/roles');

      if (response.data.success) {
        setRoles(response.data.roles);
        console.log('Roles fetched:', response.data.roles.length);
      }
    } catch (error) {
      console.error('Fetch roles error:', error);
      message.error('Failed to load roles');
    } finally {
      setFetchingRoles(false);
    }
  };

  // Fetch HISTORICAL dashboards from Superset API (WITH AUTHENTICATION)
  const fetchHistoricalDashboardsFromSuperset = async () => {
    setFetchingDashboards(true);
    try {
      console.log('🔐 Fetching historical dashboards with authentication...');
      
      // Get access token using shared authentication
      const accessToken = await getSupersetAccessToken();
      
      const response = await axios.get(`${SUPERSET_CONFIG.url}/api/v1/dashboard/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data && response.data.result) {
        // Map Superset API response to our format
        const dashboards = response.data.result.map(dashboard => ({
          dashboard_id: dashboard.id,
          dashboard_name: dashboard.dashboard_title,
          dashboard_type: 'historical reports',
          url: dashboard.url,
          uuid: dashboard.uuid,
          status: dashboard.status
        }));

        setHistoricalDashboards(dashboards);
        console.log('✓ Historical dashboards fetched from Superset:', dashboards.length);
      }
    } catch (error) {
      console.error('❌ Failed to fetch historical dashboards from Superset', error);
      
      // Better error messages
      if (error.response?.status === 401) {
        message.error('Authentication failed. Please check Superset credentials.');
      } else if (error.response?.status === 403) {
        message.error('Access denied. Insufficient permissions to fetch dashboards.');
      } else {
        message.error('Failed to load historical dashboards');
      }
    } finally {
      setFetchingDashboards(false);
    }
  };

  // Fetch LIVE dashboards from your database
  /* const fetchLiveDashboardsFromDatabase = async () => {
    try {
      const response = await axios.get('/api/dashboards');
      if (response.data.success) {
       
        const liveDashboardsOnly = response.data.dashboards.filter(
          d => d.dashboard_type === 'live reports'
        );
        setLiveDashboards(liveDashboardsOnly);
        console.log('✓ Live dashboards fetched from database:', liveDashboardsOnly.length);
      }
    } catch (error) {
      console.error('Failed to fetch live dashboards', error);
      message.error('Failed to load live dashboards');
    }
  }; */

  // =====================================================
// Fetch LIVE dashboards from Grafana API (Frontend only)
// =====================================================
const fetchLiveDashboardsFromGrafana = async () => {
  setFetchingDashboards(true);

  try {
    console.log('🔴 Fetching live dashboards from backend');

    const response = await axios.get('/api/dashboards');

    if (response.data.success) {

      
      
      setLiveDashboards(response.data.dashboards);
      console.log(
        '✓ Live dashboards loaded:',
        response.data.dashboards
      );
    }
  } catch (error) {
    console.error('❌ Failed to load live dashboards', error);
    message.error('Failed to load live dashboards');
  } finally {
    setFetchingDashboards(false);
  }
};


  // Fetch columns for a specific dashboard from Superset (WITH AUTHENTICATION)
  const fetchDashboardColumns = async (dashboardId) => {
    // Check if already fetched
    if (dashboardColumns[dashboardId]) {
      return dashboardColumns[dashboardId];
    }

    setLoadingColumns(prev => ({ ...prev, [dashboardId]: true }));

    try {
      console.log(`🔐 Fetching columns for dashboard ${dashboardId} with authentication...`);
      
      // Get access token using shared authentication
      const accessToken = await getSupersetAccessToken();
      
      const response = await axios.get(
        `${SUPERSET_CONFIG.url}/api/v1/dashboard/${dashboardId}/datasets`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data && response.data.result && response.data.result.length > 0) {
        // Get all column names from the first dataset
        const dataset = response.data.result[0];
        const columns = dataset.columns.map(col => col.column_name);

        console.log(`✓ Columns fetched for dashboard ${dashboardId}:`, columns);

        // Store columns in state
        setDashboardColumns(prev => ({
          ...prev,
          [dashboardId]: columns
        }));

        return columns;
      }

      return [];
    } catch (error) {
      console.error(`❌ Failed to fetch columns for dashboard ${dashboardId}:`, error);
      
      // Better error messages
      if (error.response?.status === 401) {
        message.error('Authentication expired. Refreshing...');
        // Token might be expired, try one more time
        try {
          const accessToken = await getSupersetAccessToken();
          const retryResponse = await axios.get(
            `${SUPERSET_CONFIG.url}/api/v1/dashboard/${dashboardId}/datasets`,
            {
              headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
              }
            }
          );
          
          if (retryResponse.data && retryResponse.data.result && retryResponse.data.result.length > 0) {
            const dataset = retryResponse.data.result[0];
            const columns = dataset.columns.map(col => col.column_name);
            
            setDashboardColumns(prev => ({
              ...prev,
              [dashboardId]: columns
            }));
            
            return columns;
          }
        } catch (retryError) {
          message.error('Failed to load columns after retry');
        }
      } else {
        message.error(`Failed to load columns for this dashboard`);
      }
      
      return [];
    } finally {
      setLoadingColumns(prev => ({ ...prev, [dashboardId]: false }));
    }
  };

  // Get all dashboards combined
  const getAllDashboards = () => {
    return [...historicalDashboards, ...liveDashboards];
  };

  // Handle dashboard selection change
  const handleDashboardSelectionChange = (selectedDashboardNames) => {
    const allDashboards = getAllDashboards();

    // Get full dashboard objects for selected dashboards
    const selectedDashboards = allDashboards.filter(d =>
      selectedDashboardNames.includes(d.dashboard_name)
    );

    // Create or update configurations ONLY for historical reports
    const newConfigurations = selectedDashboards
      .filter(dashboard => dashboard.dashboard_type === 'historical reports')
      .map(dashboard => {
        // Check if configuration already exists
        const existing = dashboardConfigurations.find(
          dc => dc.dashboard_id === dashboard.dashboard_id
        );

        if (existing) {
          return existing; // Keep existing configuration
        } else {
          // Fetch columns for this dashboard
          fetchDashboardColumns(dashboard.dashboard_id);

          // Create new configuration with empty filters
          return {
            dashboard_name: dashboard.dashboard_name,
            dashboard_id: dashboard.dashboard_id,
            dashboard_type: dashboard.dashboard_type,
            report_configurations: []
          };
        }
      });

    setDashboardConfigurations(newConfigurations);
  };

  // Add filter row to specific dashboard
  const addFilterRow = (dashboardId) => {
    setDashboardConfigurations(prev =>
      prev.map(dc => {
        if (dc.dashboard_id === dashboardId) {
          return {
            ...dc,
            report_configurations: [
              ...dc.report_configurations,
              { filter_by: '', values: '' }
            ]
          };
        }
        return dc;
      })
    );
  };

  // Remove filter row from specific dashboard
  const removeFilterRow = (dashboardId, filterIndex) => {
    setDashboardConfigurations(prev =>
      prev.map(dc => {
        if (dc.dashboard_id === dashboardId) {
          return {
            ...dc,
            report_configurations: dc.report_configurations.filter(
              (_, index) => index !== filterIndex
            )
          };
        }
        return dc;
      })
    );
  };

  // Update filter in specific dashboard
  const updateFilter = (dashboardId, filterIndex, field, value) => {
    setDashboardConfigurations(prev =>
      prev.map(dc => {
        if (dc.dashboard_id === dashboardId) {
          const updatedConfigs = [...dc.report_configurations];
          updatedConfigs[filterIndex] = {
            ...updatedConfigs[filterIndex],
            [field]: value
          };
          return {
            ...dc,
            report_configurations: updatedConfigs
          };
        }
        return dc;
      })
    );
  };

  // Show create modal
  const showCreateModal = () => {
    setIsCreateModalOpen(true);
    setActiveTab('general');
    setDashboardConfigurations([]);
  };

  // Show view modal with role details
  const showViewModal = (role) => {
    setSelectedRole(role);
    setIsViewModalOpen(true);
  };

  // Handle create modal cancel
  const handleCreateCancel = () => {
    setIsCreateModalOpen(false);
    form.resetFields();
    setDashboardConfigurations([]);
    setActiveTab('general');
  };

  // Handle view modal cancel
  const handleViewCancel = () => {
    setIsViewModalOpen(false);
    setSelectedRole(null);
  };

  // Handle create role - Updated submission
  const handleCreateRole = async (values) => {
    setLoading(true);

    try {
      const allDashboards = getAllDashboards();

      // Get all selected dashboards
      const selectedDashboards = allDashboards.filter(d =>
        values.permissions.includes(d.dashboard_name)
      );

      // Prepare permissions with configurations as JSONB structure
      const permissions = selectedDashboards.map(dashboard => {
        // Find configuration if it exists (only for historical reports)
        const config = dashboardConfigurations.find(
          dc => dc.dashboard_id === dashboard.dashboard_id
        );

        return {
          dashboard_name: dashboard.dashboard_name,
          dashboard_id: dashboard.dashboard_id,
          dashboard_type: dashboard.dashboard_type,
          grafana_uid: dashboard.grafana_uid, // ✅ ADD THIS
          report_configurations: config ? config.report_configurations.filter(
            rc => rc.filter_by && rc.values
          ) : []
        };
      });

      console.log('Submitting role with permissions with Grafana UID :', permissions);

      // Call backend API - permissions will be sent as JSON array
      const response = await axios.post('/api/roles', {
        role_name: values.roleName,
        permissions: permissions,  // Sent as array of objects
        created_by: user.user_id
      });

      if (response.data.success) {
        message.success('Superset role created successfully!');
        await fetchRoles();
        setIsCreateModalOpen(false);
        form.resetFields();
        setDashboardConfigurations([]);
        setActiveTab('general');
      }

    } catch (error) {
      console.error('Create role error:', error);

      if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else if (error.response?.status === 409) {
        message.error('Role with this name already exists!');
      } else {
        message.error('Failed to create role. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Dropdown menu items for each role
  const getMenuItems = (role) => [
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined />,
      onClick: () => showEditModal(role)
    },
    {
      key: 'view',
      label: 'View Details',
      icon: <EyeOutlined />,
      onClick: () => showViewModal(role)
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <DeleteOutlined />,
      danger: true,
      disabled: role.assignedUsers > 0, // Disable if users are assigned
      onClick: () => showDeleteModal(role)
    }
  ];

  // Get role color based on name
  const getRoleColor = (roleName) => {
    const colors = {
      'Admin': '#f50',
      'Analyst': '#2db7f5',
      'Viewer': '#87d068',
      'Manager': '#108ee9',
      'Developer': '#9254de'
    };
    return colors[roleName] || '#ff6b35';
  };

  // Get creator name from created_by ID
  const getCreatorName = (createdBy) => {
    return createdBy ? `User ${createdBy}` : 'System';
  };

  // Get available columns for a dashboard
  const getAvailableColumns = (dashboardId) => {
    return dashboardColumns[dashboardId] || [];
  };

  // Get dashboard icon and color based on type
  const getDashboardStyle = (dashboardType) => {
    if (dashboardType === 'historical reports') {
      return {
        icon: '📊',
        gradient: 'linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)',
        bgColor: '#fff5f0'
      };
    } else {
      return {
        icon: '🔴',
        gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        bgColor: '#fff5f7'
      };
    }
  };

  // Show edit modal
  const showEditModal = (role) => {
    console.log('Editing role:', role);

    setEditingRole(role);
    setIsEditModalOpen(true);
    setActiveTab('general');

    // Pre-fill form with existing role data
    editForm.setFieldsValue({
      roleName: role.name
    });

    // Handle permissions - could be old format (array of strings) or new format (array of objects)
    let dashboardNames = [];
    let configs = [];

    if (Array.isArray(role.permissions)) {
      role.permissions.forEach(perm => {
        if (typeof perm === 'string') {
          // Old format: just dashboard name
          dashboardNames.push(perm);
        } else if (typeof perm === 'object' && perm.dashboard_name) {
          // New format: full object
          dashboardNames.push(perm.dashboard_name);

          // If it has report configurations and is historical, add to configs
          if (perm.dashboard_type === 'historical reports' && perm.report_configurations) {
            configs.push({
              dashboard_name: perm.dashboard_name,
              dashboard_id: perm.dashboard_id,
              dashboard_type: perm.dashboard_type,
              report_configurations: perm.report_configurations
            });

            // Fetch columns for this dashboard if not already fetched
            if (perm.dashboard_id) {
              fetchDashboardColumns(perm.dashboard_id);
            }
          }
        }
      });
    }

    editForm.setFieldsValue({
      permissions: dashboardNames
    });

    setDashboardConfigurations(configs);
  };

  // Handle edit modal cancel
  const handleEditCancel = () => {
    setIsEditModalOpen(false);
    setEditingRole(null);
    editForm.resetFields();
    setDashboardConfigurations([]);
    setActiveTab('general');
  };

  // Handle update role
  const handleUpdateRole = async (values) => {
    if (!editingRole) return;

    setLoading(true);

    try {
      const allDashboards = getAllDashboards();

      // Get all selected dashboards
      const selectedDashboards = allDashboards.filter(d =>
        values.permissions.includes(d.dashboard_name)
      );

      // Prepare permissions with configurations
      const permissions = selectedDashboards.map(dashboard => {
        // Find configuration if it exists (only for historical reports)
        const config = dashboardConfigurations.find(
          dc => dc.dashboard_id === dashboard.dashboard_id
        );

        return {
          dashboard_name: dashboard.dashboard_name,
          dashboard_id: dashboard.dashboard_id,
          dashboard_type: dashboard.dashboard_type,
          grafana_uid: dashboard.grafana_uid,
          report_configurations: config ? config.report_configurations.filter(
            rc => rc.filter_by && rc.values
          ) : []
        };
      });

      console.log('Updating role with permissions:', permissions);

      // Call backend API
      const response = await axios.put(`/api/roles/${editingRole.role_id}`, {
        role_name: values.roleName,
        permissions: permissions,
        updated_by: user.user_id
      });

      if (response.data.success) {
        message.success('Role updated successfully!');
        await fetchRoles();
        setIsEditModalOpen(false);
        setEditingRole(null);
        editForm.resetFields();
        setDashboardConfigurations([]);
        setActiveTab('general');
      }

    } catch (error) {
      console.error('Update role error:', error);

      if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else if (error.response?.status === 409) {
        message.error('Role with this name already exists!');
      } else if (error.response?.status === 404) {
        message.error('Role not found');
      } else {
        message.error('Failed to update role. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle dashboard selection change for EDIT modal
  const handleEditDashboardSelectionChange = (selectedDashboardNames) => {
    const allDashboards = getAllDashboards();

    // Get full dashboard objects for selected dashboards
    const selectedDashboards = allDashboards.filter(d =>
      selectedDashboardNames.includes(d.dashboard_name)
    );

    // Create or update configurations ONLY for historical reports
    const newConfigurations = selectedDashboards
      .filter(dashboard => dashboard.dashboard_type === 'historical reports')
      .map(dashboard => {
        // Check if configuration already exists (from existing role data)
        const existing = dashboardConfigurations.find(
          dc => dc.dashboard_id === dashboard.dashboard_id
        );

        if (existing) {
          return existing; // Keep existing configuration
        } else {
          // Fetch columns for this dashboard
          fetchDashboardColumns(dashboard.dashboard_id);

          // Create new configuration with empty filters
          return {
            dashboard_name: dashboard.dashboard_name,
            dashboard_id: dashboard.dashboard_id,
            dashboard_type: dashboard.dashboard_type,
            report_configurations: []
          };
        }
      });

    setDashboardConfigurations(newConfigurations);
  };

  // Show delete confirmation modal
  const showDeleteModal = (role) => {
    // Check if role has assigned users
    if (role.assignedUsers > 0) {
      message.warning(`Cannot delete role "${role.name}". It has ${role.assignedUsers} assigned user(s).`);
      return;
    }

    setRoleToDelete(role);
    setIsDeleteModalOpen(true);
  };

  // Cancel delete
  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
    setRoleToDelete(null);
  };

  // Delete role function
  const handleDeleteRole = async () => {
    if (!roleToDelete) return;

    setDeleteLoading(true);

    try {
      const response = await axios.delete(`/api/roles/${roleToDelete.role_id}`, {
        data: {
          deleted_by: user.user_id
        }
      });

      if (response.data.success) {
        message.success(`Role "${roleToDelete.name}" deleted successfully!`);

        // Remove role from local state
        setRoles(roles.filter(role => role.id !== roleToDelete.id));

        // Close modal
        setIsDeleteModalOpen(false);
        setRoleToDelete(null);

        // Refresh roles list
        await fetchRoles();
      }

    } catch (error) {
      console.error('Delete role error:', error);

      if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else if (error.response?.status === 400) {
        message.error('Cannot delete role with assigned users');
      } else if (error.response?.status === 404) {
        message.error('Role not found or already deleted');
      } else {
        message.error('Failed to delete role. Please try again.');
      }
    } finally {
      setDeleteLoading(false);
    }
  };


  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Superset Roles Management</h2>
        <button className="btn-primary" onClick={showCreateModal}>
          + Add New Role
        </button>
      </div>

      {/* Roles Table */}
      <div className="table-container">
        {fetchingRoles ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <p style={{ marginTop: '20px', color: '#666' }}>Loading roles...</p>
          </div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '180px' }}>Role Name</th>
                  <th>Dashboard Permissions</th>
                  <th style={{ width: '140px' }}>Created By</th>
                  <th style={{ width: '120px' }}>Assigned Users</th>
                  <th style={{ width: '120px' }}>Created Date</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                      No roles found. Click "Add New Role" to create one.
                    </td>
                  </tr>
                ) : (
                  roles.map(role => (
                    <tr key={role.id}>
                      <td>
                        <span style={{
                          fontWeight: '600',
                          color: getRoleColor(role.name),
                          fontSize: '1rem'
                        }}>
                          {role.name}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                          {Array.isArray(role.permissions) && role.permissions.slice(0, 3).map((perm, idx) => (
                            <Tag key={idx} color="blue">
                              {typeof perm === 'string' ? perm : perm.dashboard_name}
                            </Tag>
                          ))}
                          {Array.isArray(role.permissions) && role.permissions.length > 3 && (
                            <Tag color="default">
                              +{role.permissions.length - 3} more
                            </Tag>
                          )}
                          {(!role.permissions || role.permissions.length === 0) && (
                            <span style={{ color: '#999', fontSize: '0.9rem' }}>
                              No permissions assigned
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span style={{ color: '#555', fontSize: '0.95rem' }}>
                          {getCreatorName(role.created_by)}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.25rem 0.75rem',
                          backgroundColor: role.assignedUsers > 0 ? '#e6f7ff' : '#f5f5f5',
                          color: role.assignedUsers > 0 ? '#1890ff' : '#999',
                          borderRadius: '12px',
                          fontSize: '0.9rem',
                          fontWeight: '500'
                        }}>
                          {role.assignedUsers} {role.assignedUsers === 1 ? 'user' : 'users'}
                        </span>
                      </td>
                      <td>{new Date(role.created_at).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                          <Dropdown
                            menu={{ items: getMenuItems(role) }}
                            trigger={['click']}
                            placement="bottomRight"
                          >
                            <Button
                              type="text"
                              icon={<MoreOutlined style={{ fontSize: '1.2rem' }} />}
                              style={{ padding: '4px 8px' }}
                            />
                          </Dropdown>

                          {role.assignedUsers > 0 && (
                            <span
                              title="Cannot delete - has assigned users"
                              style={{
                                fontSize: "1rem",
                                color: "#fa1414a2",
                                opacity: 0.85,
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                cursor: "help"
                              }}
                            >
                              <RiLockFill />
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </>
        )}
      </div>

      {/* Create Role Modal */}
      <Modal
        title={
          <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>
            Create New Superset Role
          </div>
        }
        open={isCreateModalOpen}
        onCancel={handleCreateCancel}
        footer={null}
        width={1000}
        destroyOnClose
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{ marginTop: '1rem' }}
          type="card"
        >
          {/* General Tab */}
          <TabPane
            tab={
              <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                📋 General
              </span>
            }
            key="general"
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleCreateRole}
              autoComplete="off"
              style={{ marginTop: '1rem' }}
            >
              <Form.Item
                label={<span style={{ fontSize: '1rem', fontWeight: '500' }}>Role Name</span>}
                name="roleName"
                rules={[
                  { required: true, message: 'Please enter role name' },
                  { min: 3, message: 'Role name must be at least 3 characters' },
                  {
                    pattern: /^[a-zA-Z\s]+$/,
                    message: 'Role name can only contain letters and spaces'
                  }
                ]}
              >
                <Input
                  placeholder="Enter superset role name (e.g., Data Analyst, Report Viewer)"
                  size="large"
                  style={{ fontSize: '1rem' }}
                />
              </Form.Item>

              <Form.Item
                label={
                  <span style={{ fontSize: '1rem', fontWeight: '500' }}>
                    Select Dashboards (Multi-select)
                  </span>
                }
                name="permissions"
                rules={[
                  { required: true, message: 'Please select at least one dashboard' }
                ]}
              >
                <Select
                  mode="multiple"
                  placeholder={fetchingDashboards ? "Loading dashboards..." : "Select dashboards this role can access"}
                  size="large"
                  style={{ width: '100%' }}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  maxTagCount="responsive"
                  onChange={handleDashboardSelectionChange}
                  loading={fetchingDashboards}
                  disabled={fetchingDashboards}
                >
                  {/* Historical Reports Group - From Superset API */}
                  <OptGroup label="📊 Historical Reports (Superset)">
                    {historicalDashboards.map(dashboard => (
                      <Option
                        key={getDashboardKey(dashboard)}
                        value={dashboard.dashboard_name}
                      >
                        {dashboard.dashboard_name}
                      </Option>
                    ))}
                  </OptGroup>

                  {/* Live Reports Group - From Database */}
                  <OptGroup label="🔴 Live Reports">
                    {liveDashboards.map(dashboard => (
                      <Option
                        key={getDashboardKey(dashboard)}
                        value={dashboard.dashboard_name}
                      >
                        {dashboard.dashboard_name}
                      </Option>
                    ))}
                  </OptGroup>
                </Select>
              </Form.Item>

              <div style={{
                background: 'linear-gradient(135deg, #ff6b3515 0%, #ff8c4215 100%)',
                padding: '1.2rem',
                borderRadius: '10px',
                marginBottom: '1rem',
                border: '1px solid #ff6b3530',
                boxShadow: '0 2px 8px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6' }}>
                  <strong style={{ color: '#ff6b35', fontSize: '1.05rem' }}>💡 Next Step:</strong>
                  <br />
                  If you selected <strong>Historical Reports</strong>, switch to the <strong>"Report Configurations"</strong> tab to set up custom filters.
                  <br />
                  <span style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>
                    Note: Live Reports don't require filter configuration.
                  </span>
                </div>
              </div>
            </Form>
          </TabPane>

          {/* Report Configurations Tab */}
          <TabPane
            tab={
              <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                ⚙️ Report Configurations
                {dashboardConfigurations.length > 0 && (
                  <Tag color="blue" style={{ marginLeft: '0.5rem' }}>
                    {dashboardConfigurations.length}
                  </Tag>
                )}
              </span>
            }
            key="configurations"
          >
            <div style={{
              marginTop: '1rem',
              paddingRight: '1.5rem'
            }}>
              {dashboardConfigurations.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <div style={{ marginTop: '1rem' }}>
                      <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>
                        No Historical Reports Selected
                      </p>
                      <p style={{ color: '#999', fontSize: '0.95rem', marginBottom: '0.3rem' }}>
                        Please select at least one <strong>Historical Report</strong> in the "General" tab
                      </p>
                      <p style={{ color: '#bbb', fontSize: '0.85rem', fontStyle: 'italic' }}>
                        Live Reports don't require filter configurations
                      </p>
                    </div>
                  }
                  style={{
                    padding: '4rem 2rem',
                    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                    borderRadius: '12px',
                    border: '2px dashed #d9d9d9'
                  }}
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {dashboardConfigurations.map((dashboardConfig) => {
                    const style = getDashboardStyle(dashboardConfig.dashboard_type);
                    const columns = getAvailableColumns(dashboardConfig.dashboard_id);
                    const isLoadingColumns = loadingColumns[dashboardConfig.dashboard_id];

                    return (
                      <div
                        key={`${dashboardConfig.dashboard_type}-${dashboardConfig.dashboard_id}`}
                        style={{
                          background: '#fff',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                          border: '1px solid #e8e8e8'
                        }}
                      >
                        {/* Dashboard Header */}
                        <div style={{
                          background: style.gradient,
                          padding: '1rem 1.5rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                              fontSize: '1.5rem',
                              background: 'rgba(255,255,255,0.25)',
                              width: '40px',
                              height: '40px',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backdropFilter: 'blur(10px)'
                            }}>
                              {style.icon}
                            </div>
                            <div>
                              <div style={{
                                fontSize: '1.1rem',
                                fontWeight: '600',
                                color: '#fff',
                                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                              }}>
                                {dashboardConfig.dashboard_name}
                              </div>
                              <div style={{
                                fontSize: '0.8rem',
                                color: 'rgba(255,255,255,0.85)',
                                marginTop: '0.15rem'
                              }}>
                                {dashboardConfig.report_configurations.length} Filter(s)
                              </div>
                            </div>
                          </div>
                          <Button
                            type="default"
                            size="middle"
                            icon={<PlusOutlined />}
                            onClick={() => addFilterRow(dashboardConfig.dashboard_id)}
                            style={{
                              background: 'rgba(255,255,255,0.95)',
                              border: 'none',
                              fontWeight: '600',
                              height: '36px',
                              borderRadius: '8px',
                              fontSize: '0.9rem'
                            }}
                          >
                            Add Filter
                          </Button>
                        </div>

                        {/* Filters Container */}
                        <div style={{ padding: '1.5rem' }}>
                          {dashboardConfig.report_configurations.length === 0 ? (
                            <div style={{
                              textAlign: 'center',
                              padding: '2rem',
                              background: style.bgColor,
                              borderRadius: '8px',
                              border: `1px dashed ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}40`
                            }}>
                              <FilterOutlined style={{ fontSize: '2rem', color: '#ccc', marginBottom: '0.75rem' }} />
                              <p style={{ fontSize: '0.95rem', color: '#888', margin: 0 }}>
                                No filters configured. Click "Add Filter" to create one.
                              </p>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                              {dashboardConfig.report_configurations.map((config, index) => (
                                <div
                                  key={index}
                                  style={{
                                    background: style.bgColor,
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    border: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`,
                                    position: 'relative'
                                  }}
                                >
                                  {/* Filter Number Badge */}
                                  <div style={{
                                    position: 'absolute',
                                    top: '-10px',
                                    left: '15px',
                                    background: style.gradient,
                                    color: '#fff',
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '700',
                                    fontSize: '0.85rem',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                  }}>
                                    {index + 1}
                                  </div>

                                  <div style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    alignItems: 'flex-start',
                                    marginTop: '0.5rem'
                                  }}>
                                    {/* Filter By Dropdown */}
                                    <div style={{ flex: '0 0 220px' }}>
                                      <label style={{
                                        display: 'block',
                                        marginBottom: '0.5rem',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        color: '#555',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.3px'
                                      }}>
                                        <FilterOutlined style={{ marginRight: '0.4rem', fontSize: '0.75rem' }} />
                                        Filter By
                                      </label>
                                      <Select
                                        placeholder={isLoadingColumns ? "Loading columns..." : "Select column"}
                                        size="middle"
                                        style={{ width: '100%' }}
                                        value={config.filter_by || undefined}
                                        onChange={(value) =>
                                          updateFilter(dashboardConfig.dashboard_id, index, 'filter_by', value)
                                        }
                                        loading={isLoadingColumns}
                                        disabled={isLoadingColumns}
                                        notFoundContent={isLoadingColumns ? <Spin size="small" /> : "No columns available"}
                                      >
                                        {columns.map(col => (
                                          <Option key={col} value={col}>
                                            {col}
                                          </Option>
                                        ))}
                                      </Select>
                                    </div>

                                    {/* Values Input */}
                                    <div style={{ flex: '1' }}>
                                      <label style={{
                                        display: 'block',
                                        marginBottom: '0.5rem',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        color: '#555',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.3px'
                                      }}>
                                        Values
                                      </label>
                                      <Input
                                        placeholder="e.g., North, South, East, West"
                                        size="middle"
                                        value={config.values}
                                        onChange={(e) =>
                                          updateFilter(dashboardConfig.dashboard_id, index, 'values', e.target.value)
                                        }
                                      />
                                      <div style={{
                                        fontSize: '0.75rem',
                                        color: '#999',
                                        marginTop: '0.35rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.3rem'
                                      }}>
                                        💡 <span style={{ fontStyle: 'italic' }}>Tip: Separate multiple values with commas</span>
                                      </div>
                                    </div>

                                    {/* Delete Button */}
                                    <div style={{ flex: '0 0 auto', paddingTop: '1.65rem' }}>
                                      <Button
                                        danger
                                        type="primary"
                                        icon={<CloseCircleOutlined />}
                                        onClick={() => removeFilterRow(dashboardConfig.dashboard_id, index)}
                                        size="middle"
                                        style={{
                                          height: '32px',
                                          borderRadius: '6px',
                                          fontWeight: '600',
                                          fontSize: '0.85rem'
                                        }}
                                      >
                                        Remove
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </TabPane>
        </Tabs>

        {/* Footer Buttons */}
        <div style={{
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '2px solid #f0f0f0',
          display: 'flex',
          gap: '15px',
          justifyContent: 'flex-end',
          background: 'linear-gradient(to top, #fafafa, #fff)'
        }}>
          <Button
            onClick={handleCreateCancel}
            size="large"
            style={{
              height: '45px',
              borderRadius: '10px',
              fontWeight: '600',
              minWidth: '120px'
            }}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={() => form.submit()}
            loading={loading}
            size="large"
            style={{
              height: '45px',
              borderRadius: '10px',
              fontWeight: '600',
              minWidth: '120px',
              background: 'linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)',
              border: 'none',
              boxShadow: '0 4px 15px rgba(255, 107, 53, 0.4)'
            }}
          >
            Create Role
          </Button>
        </div>
      </Modal>

      {/* View Role Details Modal */}
      <Modal
        title={
          <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>
            {/* Role Configuration: {selectedRole?.name} */}
          </div>
        }
        open={isViewModalOpen}
        onCancel={handleViewCancel}
        footer={
          <Button type="primary" onClick={handleViewCancel} size="large">
            Close
          </Button>
        }
        width={800}
      >
        {selectedRole && (
          <div style={{ padding: '1rem 0' }}>
            {/* Role Name */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{
                fontSize: '0.9rem',
                color: '#999',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                fontWeight: '600',
                letterSpacing: '0.5px'
              }}>
                Role Name
              </div>
              <div style={{
                fontSize: '1.4rem',
                fontWeight: '600',
                color: getRoleColor(selectedRole.name)
              }}>
                {selectedRole.name}
              </div>
            </div>

            {/* Basic Info Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '1.5rem',
              marginBottom: '2rem',
              padding: '1.5rem',
              background: '#f8f9fa',
              borderRadius: '10px'
            }}>
              <div>
                <div style={{
                  fontSize: '0.85rem',
                  color: '#999',
                  marginBottom: '0.5rem',
                  textTransform: 'uppercase',
                  fontWeight: '600'
                }}>
                  Created By
                </div>
                <div style={{ fontSize: '1rem', color: '#333', fontWeight: '500' }}>
                  {getCreatorName(selectedRole.created_by)}
                </div>
              </div>

              <div>
                <div style={{
                  fontSize: '0.85rem',
                  color: '#999',
                  marginBottom: '0.5rem',
                  textTransform: 'uppercase',
                  fontWeight: '600'
                }}>
                  Assigned Users
                </div>
                <div style={{ fontSize: '1rem', color: '#333', fontWeight: '500' }}>
                  {selectedRole.assignedUsers} {selectedRole.assignedUsers === 1 ? 'user' : 'users'}
                </div>
              </div>

              <div>
                <div style={{
                  fontSize: '0.85rem',
                  color: '#999',
                  marginBottom: '0.5rem',
                  textTransform: 'uppercase',
                  fontWeight: '600'
                }}>
                  Created Date
                </div>
                <div style={{ fontSize: '1rem', color: '#333', fontWeight: '500' }}>
                  {new Date(selectedRole.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Dashboard Permissions Section */}
            <div>
              <div style={{
                fontSize: '1.1rem',
                color: '#333',
                marginBottom: '1rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                📊 Dashboard Permissions
                <Tag color="blue" style={{ marginLeft: '0.5rem' }}>
                  {Array.isArray(selectedRole.permissions) ? selectedRole.permissions.length : 0}
                </Tag>
              </div>

              {(!selectedRole.permissions || selectedRole.permissions.length === 0) ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: '#999',
                  background: '#f5f5f5',
                  borderRadius: '10px',
                  border: '2px dashed #ddd'
                }}>
                  <FilterOutlined style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#ccc' }} />
                  <p style={{ margin: 0, fontSize: '1rem' }}>No dashboard permissions assigned</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {Array.isArray(selectedRole.permissions) && selectedRole.permissions.map((permission, index) => {
                    const dashboardName = typeof permission === 'string' ? permission : permission.dashboard_name;
                    const dashboardType = typeof permission === 'object' ? permission.dashboard_type : 'historical reports';
                    const reportConfigs = typeof permission === 'object' ? permission.report_configurations : [];
                    const style = getDashboardStyle(dashboardType);

                    return (
                      <div
                        key={index}
                        style={{
                          background: '#fff',
                          borderRadius: '10px',
                          overflow: 'hidden',
                          border: '1px solid #e8e8e8',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                        }}
                      >
                        {/* Dashboard Header */}
                        <div style={{
                          background: style.gradient,
                          padding: '1rem 1.25rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem'
                        }}>
                          <div style={{
                            fontSize: '1.5rem',
                            background: 'rgba(255,255,255,0.25)',
                            width: '40px',
                            height: '40px',
                            borderRadius: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backdropFilter: 'blur(10px)'
                          }}>
                            {style.icon}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{
                              fontSize: '1.1rem',
                              fontWeight: '600',
                              color: '#fff',
                              textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                            }}>
                              {dashboardName}
                            </div>
                            <div style={{
                              fontSize: '0.8rem',
                              color: 'rgba(255,255,255,0.85)',
                              marginTop: '0.2rem',
                              textTransform: 'capitalize'
                            }}>
                              {dashboardType}
                            </div>
                          </div>
                          {reportConfigs && reportConfigs.length > 0 && (
                            <Tag
                              color="default"
                              style={{
                                background: 'rgba(255,255,255,0.9)',
                                border: 'none',
                                fontWeight: '600'
                              }}
                            >
                              {reportConfigs.length} {reportConfigs.length === 1 ? 'Filter' : 'Filters'}
                            </Tag>
                          )}
                        </div>

                        {/* Report Configurations */}
                        {reportConfigs && reportConfigs.length > 0 && (
                          <div style={{ padding: '1.25rem' }}>
                            <div style={{
                              fontSize: '0.9rem',
                              color: '#666',
                              marginBottom: '1rem',
                              fontWeight: '600',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px'
                            }}>
                              <FilterOutlined style={{ marginRight: '0.5rem' }} />
                              Report Filters
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                              {reportConfigs.map((config, configIndex) => (
                                <div
                                  key={configIndex}
                                  style={{
                                    background: style.bgColor,
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    border: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem'
                                  }}
                                >
                                  <div style={{
                                    background: style.gradient,
                                    color: '#fff',
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '700',
                                    fontSize: '0.85rem',
                                    flexShrink: 0
                                  }}>
                                    {configIndex + 1}
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <div style={{
                                      fontSize: '0.85rem',
                                      color: '#666',
                                      marginBottom: '0.3rem',
                                      fontWeight: '600'
                                    }}>
                                      Filter By:
                                    </div>
                                    <div style={{
                                      fontSize: '1rem',
                                      color: '#333',
                                      fontWeight: '600'
                                    }}>
                                      {config.filter_by}
                                    </div>
                                  </div>
                                  <div style={{ flex: 2 }}>
                                    <div style={{
                                      fontSize: '0.85rem',
                                      color: '#666',
                                      marginBottom: '0.3rem',
                                      fontWeight: '600'
                                    }}>
                                      Values:
                                    </div>
                                    <div style={{
                                      fontSize: '0.95rem',
                                      color: '#555',
                                      background: '#fff',
                                      padding: '0.5rem 0.75rem',
                                      borderRadius: '6px',
                                      border: '1px solid #e0e0e0'
                                    }}>
                                      {config.values}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* No Filters Message */}
                        {(!reportConfigs || reportConfigs.length === 0) && dashboardType === 'historical reports' && (
                          <div style={{
                            padding: '1.5rem',
                            textAlign: 'center',
                            color: '#999',
                            fontSize: '0.9rem',
                            background: style.bgColor,
                            borderTop: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`
                          }}>
                            No report filters configured for this dashboard
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Role Modal */}
      <Modal
        title={
          <div style={{ fontSize: '1.3rem', fontWeight: '600' }}>
            Edit Superset Role
          </div>
        }
        open={isEditModalOpen}
        onCancel={handleEditCancel}
        footer={null}
        width={1000}
        destroyOnClose
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          style={{ marginTop: '1rem' }}
          type="card"
        >
          {/* General Tab */}
          <TabPane
            tab={
              <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                📋 General
              </span>
            }
            key="general"
          >
            <Form
              form={editForm}
              layout="vertical"
              onFinish={handleUpdateRole}
              autoComplete="off"
              style={{ marginTop: '1rem' }}
            >
              <Form.Item
                label={<span style={{ fontSize: '1rem', fontWeight: '500' }}>Role Name</span>}
                name="roleName"
                rules={[
                  { required: true, message: 'Please enter role name' },
                  { min: 3, message: 'Role name must be at least 3 characters' },
                  {
                    pattern: /^[a-zA-Z\s]+$/,
                    message: 'Role name can only contain letters and spaces'
                  }
                ]}
              >
                <Input
                  placeholder="Enter superset role name (e.g., Data Analyst, Report Viewer)"
                  size="large"
                  style={{ fontSize: '1rem' }}
                />
              </Form.Item>

              <Form.Item
                label={
                  <span style={{ fontSize: '1rem', fontWeight: '500' }}>
                    Select Dashboards (Multi-select)
                  </span>
                }
                name="permissions"
                rules={[
                  { required: true, message: 'Please select at least one dashboard' }
                ]}
              >
                <Select
                  mode="multiple"
                  placeholder={fetchingDashboards ? "Loading dashboards..." : "Select dashboards this role can access"}
                  size="large"
                  style={{ width: '100%' }}
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  maxTagCount="responsive"
                  onChange={handleEditDashboardSelectionChange}
                  loading={fetchingDashboards}
                  disabled={fetchingDashboards}
                >
                  {/* Historical Reports Group - From Superset API */}
                  <OptGroup label="📊 Historical Reports (Superset)">
                    {historicalDashboards.map(dashboard => (
                      <Option
                          key={getDashboardKey(dashboard)}
                          value={dashboard.dashboard_name}
                      >
                        {dashboard.dashboard_name}
                      </Option>
                    ))}
                  </OptGroup>

                  {/* Live Reports Group - From Database */}
                  <OptGroup label="🔴 Live Reports">
                    {liveDashboards.map(dashboard => (
                      <Option
                          key={getDashboardKey(dashboard)}
                          value={dashboard.dashboard_name}
                      >
                        {dashboard.dashboard_name}
                      </Option>
                    ))}
                  </OptGroup>
                </Select>
              </Form.Item>

              <div style={{
                background: 'linear-gradient(135deg, #ff6b3515 0%, #ff8c4215 100%)',
                padding: '1.2rem',
                borderRadius: '10px',
                marginBottom: '1rem',
                border: '1px solid #ff6b3530',
                boxShadow: '0 2px 8px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{ fontSize: '0.95rem', color: '#555', lineHeight: '1.6' }}>
                  <strong style={{ color: '#ff6b35', fontSize: '1.05rem' }}>💡 Next Step:</strong>
                  <br />
                  If you selected <strong>Historical Reports</strong>, switch to the <strong>"Report Configurations"</strong> tab to set up custom filters.
                  <br />
                  <span style={{ fontSize: '0.85rem', color: '#888', fontStyle: 'italic' }}>
                    Note: Live Reports don't require filter configuration.
                  </span>
                </div>
              </div>
            </Form>
          </TabPane>

          {/* Report Configurations Tab - SAME AS CREATE MODAL */}
          <TabPane
            tab={
              <span style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                ⚙️ Report Configurations
                {dashboardConfigurations.length > 0 && (
                  <Tag color="blue" style={{ marginLeft: '0.5rem' }}>
                    {dashboardConfigurations.length}
                  </Tag>
                )}
              </span>
            }
            key="configurations"
          >
            <div style={{
              marginTop: '1rem',
              paddingRight: '1.5rem'
            }}>
              {dashboardConfigurations.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={
                    <div style={{ marginTop: '1rem' }}>
                      <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>
                        No Historical Reports Selected
                      </p>
                      <p style={{ color: '#999', fontSize: '0.95rem', marginBottom: '0.3rem' }}>
                        Please select at least one <strong>Historical Report</strong> in the "General" tab
                      </p>
                      <p style={{ color: '#bbb', fontSize: '0.85rem', fontStyle: 'italic' }}>
                        Live Reports don't require filter configurations
                      </p>
                    </div>
                  }
                  style={{
                    padding: '4rem 2rem',
                    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                    borderRadius: '12px',
                    border: '2px dashed #d9d9d9'
                  }}
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {dashboardConfigurations.map((dashboardConfig) => {
                    const style = getDashboardStyle(dashboardConfig.dashboard_type);
                    const columns = getAvailableColumns(dashboardConfig.dashboard_id);
                    const isLoadingColumns = loadingColumns[dashboardConfig.dashboard_id];

                    return (
                      <div
                        key={`${dashboardConfig.dashboard_type}-${dashboardConfig.dashboard_id}`}
                        style={{
                          background: '#fff',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                          border: '1px solid #e8e8e8'
                        }}
                      >
                        {/* Dashboard Header */}
                        <div style={{
                          background: style.gradient,
                          padding: '1rem 1.5rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{
                              fontSize: '1.5rem',
                              background: 'rgba(255,255,255,0.25)',
                              width: '40px',
                              height: '40px',
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backdropFilter: 'blur(10px)'
                            }}>
                              {style.icon}
                            </div>
                            <div>
                              <div style={{
                                fontSize: '1.1rem',
                                fontWeight: '600',
                                color: '#fff',
                                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
                              }}>
                                {dashboardConfig.dashboard_name}
                              </div>
                              <div style={{
                                fontSize: '0.8rem',
                                color: 'rgba(255,255,255,0.85)',
                                marginTop: '0.15rem'
                              }}>
                                {dashboardConfig.report_configurations.length} Filter(s)
                              </div>
                            </div>
                          </div>
                          <Button
                            type="default"
                            size="middle"
                            icon={<PlusOutlined />}
                            onClick={() => addFilterRow(dashboardConfig.dashboard_id)}
                            style={{
                              background: 'rgba(255,255,255,0.95)',
                              border: 'none',
                              fontWeight: '600',
                              height: '36px',
                              borderRadius: '8px',
                              fontSize: '0.9rem'
                            }}
                          >
                            Add Filter
                          </Button>
                        </div>

                        {/* Filters Container - SAME AS CREATE MODAL */}
                        <div style={{ padding: '1.5rem' }}>
                          {dashboardConfig.report_configurations.length === 0 ? (
                            <div style={{
                              textAlign: 'center',
                              padding: '2rem',
                              background: style.bgColor,
                              borderRadius: '8px',
                              border: `1px dashed ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}40`
                            }}>
                              <FilterOutlined style={{ fontSize: '2rem', color: '#ccc', marginBottom: '0.75rem' }} />
                              <p style={{ fontSize: '0.95rem', color: '#888', margin: 0 }}>
                                No filters configured. Click "Add Filter" to create one.
                              </p>
                            </div>
                          ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                              {dashboardConfig.report_configurations.map((config, index) => (
                                <div
                                  key={index}
                                  style={{
                                    background: style.bgColor,
                                    padding: '1rem',
                                    borderRadius: '8px',
                                    border: `1px solid ${style.gradient.match(/#[a-f0-9]{6}/i)[0]}20`,
                                    position: 'relative'
                                  }}
                                >
                                  {/* Filter Number Badge */}
                                  <div style={{
                                    position: 'absolute',
                                    top: '-10px',
                                    left: '15px',
                                    background: style.gradient,
                                    color: '#fff',
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: '700',
                                    fontSize: '0.85rem',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                  }}>
                                    {index + 1}
                                  </div>

                                  <div style={{
                                    display: 'flex',
                                    gap: '1rem',
                                    alignItems: 'flex-start',
                                    marginTop: '0.5rem'
                                  }}>
                                    {/* Filter By Dropdown */}
                                    <div style={{ flex: '0 0 220px' }}>
                                      <label style={{
                                        display: 'block',
                                        marginBottom: '0.5rem',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        color: '#555',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.3px'
                                      }}>
                                        <FilterOutlined style={{ marginRight: '0.4rem', fontSize: '0.75rem' }} />
                                        Filter By
                                      </label>
                                      <Select
                                        placeholder={isLoadingColumns ? "Loading columns..." : "Select column"}
                                        size="middle"
                                        style={{ width: '100%' }}
                                        value={config.filter_by || undefined}
                                        onChange={(value) =>
                                          updateFilter(dashboardConfig.dashboard_id, index, 'filter_by', value)
                                        }
                                        loading={isLoadingColumns}
                                        disabled={isLoadingColumns}
                                        notFoundContent={isLoadingColumns ? <Spin size="small" /> : "No columns available"}
                                      >
                                        {columns.map(col => (
                                          <Option key={col} value={col}>
                                            {col}
                                          </Option>
                                        ))}
                                      </Select>
                                    </div>

                                    {/* Values Input */}
                                    <div style={{ flex: '1' }}>
                                      <label style={{
                                        display: 'block',
                                        marginBottom: '0.5rem',
                                        fontSize: '0.8rem',
                                        fontWeight: '600',
                                        color: '#555',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.3px'
                                      }}>
                                        Values
                                      </label>
                                      <Input
                                        placeholder="e.g., North, South, East, West"
                                        size="middle"
                                        value={config.values}
                                        onChange={(e) =>
                                          updateFilter(dashboardConfig.dashboard_id, index, 'values', e.target.value)
                                        }
                                      />
                                      <div style={{
                                        fontSize: '0.75rem',
                                        color: '#999',
                                        marginTop: '0.35rem',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.3rem'
                                      }}>
                                        💡 <span style={{ fontStyle: 'italic' }}>Tip: Separate multiple values with commas</span>
                                      </div>
                                    </div>

                                    {/* Delete Button */}
                                    <div style={{ flex: '0 0 auto', paddingTop: '1.65rem' }}>
                                      <Button
                                        danger
                                        type="primary"
                                        icon={<CloseCircleOutlined />}
                                        onClick={() => removeFilterRow(dashboardConfig.dashboard_id, index)}
                                        size="middle"
                                        style={{
                                          height: '32px',
                                          borderRadius: '6px',
                                          fontWeight: '600',
                                          fontSize: '0.85rem'
                                        }}
                                      >
                                        Remove
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </TabPane>
        </Tabs>

        {/* Footer Buttons */}
        <div style={{
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '2px solid #f0f0f0',
          display: 'flex',
          gap: '15px',
          justifyContent: 'flex-end',
          background: 'linear-gradient(to top, #fafafa, #fff)'
        }}>
          <Button
            onClick={handleEditCancel}
            size="large"
            style={{
              height: '45px',
              borderRadius: '10px',
              fontWeight: '600',
              minWidth: '120px'
            }}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={() => editForm.submit()}
            loading={loading}
            size="large"
            style={{
              height: '45px',
              borderRadius: '10px',
              fontWeight: '600',
              minWidth: '120px',
              background: 'linear-gradient(135deg, #ff6b35 0%, #ff8c42 100%)',
              border: 'none',
              boxShadow: '0 4px 15px rgba(255, 107, 53, 0.4)'
            }}
          >
            Update Role
          </Button>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '22px' }} />
            <span>Delete Role</span>
          </div>
        }
        open={isDeleteModalOpen}
        onCancel={handleDeleteCancel}
        width={550}
        footer={[
          <Button key="cancel" size="large" onClick={handleDeleteCancel}>
            Cancel
          </Button>,
          <Button
            key="delete"
            danger
            size="large"
            loading={deleteLoading}
            onClick={handleDeleteRole}
          >
            Delete
          </Button>
        ]}
      >
        {roleToDelete && (
          <div style={{ padding: '10px 0' }}>
            <p style={{ fontSize: '1.05rem', marginBottom: '1rem', color: '#333' }}>
              Are you sure you want to delete the role <strong style={{ color: '#ff4d4f' }}>"{roleToDelete.name}"</strong>?
            </p>

            {/* Warning Message */}
            <div style={{ 
              background: '#fff2f0',
              padding: '12px', 
              borderRadius: '6px',
              border: '1px solid #ffccc7',
              marginBottom: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '16px', marginTop: '2px' }} />
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: '600', color: '#d32f2f', marginBottom: '4px' }}>
                    This action cannot be undone
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#666', lineHeight: '1.4' }}>
                    The role will be permanently removed. All dashboard permissions and report configurations will be deleted.
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            {roleToDelete.assignedUsers === 0 && (
              <div style={{ 
                fontSize: '0.8rem', 
                color: '#666',
                fontStyle: 'italic',
                padding: '8px 10px',
                background: '#e6f7ff',
                borderRadius: '4px',
                borderLeft: '3px solid #1890ff'
              }}>
                💡 This role has no assigned users and can be safely deleted.
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default CreateRolesPage;