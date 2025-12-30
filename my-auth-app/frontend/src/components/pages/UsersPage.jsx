import { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, Button, message, Spin, Dropdown } from 'antd';
import { MoreOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import 'antd/dist/reset.css';
import axios from 'axios';

const { Option } = Select;

function UsersPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [fetchingUsers, setFetchingUsers] = useState(true);
  const [supersetRoles, setSupersetRoles] = useState([]);
  const [systemRoles, setSystemRoles] = useState([]);

  // Fetch SuperSet Roles 
  useEffect(() => {
    fetchSupersetRoles();
    fetchSystemRoles();
  }, []);

  const fetchSupersetRoles = async () => {
    try {
      const response = await axios.get("/api/supersetroles");

      if (response.data.success) {
        setSupersetRoles(response.data.roles);
      }
    } catch (err) {
      console.log("Failed to load the SuperSet Roles");
      message.error("Failed to load superset roles");
    }
  };

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setFetchingUsers(true);
    try {
      const response = await axios.get('/api/users');

      if (response.data.success) {
        setUsers(response.data.users);
        console.log('Users fetched:', response.data.users.length);
      }
    } catch (error) {
      console.error('Fetch users error:', error);
      message.error('Failed to load users');
    } finally {
      setFetchingUsers(false);
    }
  };

  const fetchSystemRoles = async () => {
    try {
      const response = await axios.get('/api/systemroles');

      if (response.data.success) {
        setSystemRoles(response.data.roles);
        console.log('System roles fetched:', response.data.roles.length);
      }
    } catch (error) {
      console.error('Fetch system roles error:', error);
      message.error('Failed to load system roles');
    } finally {
    }
  };



  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  const handleCreateUser = async (values) => {
    setLoading(true);

    try {
      const response = await axios.post('/api/create-user', {
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        role_id: getRoleId(values.role),
        gender: values.gender,
        superset_role: values.supersetRole,
        created_by: 1
      });

      if (response.data.success) {
        message.success('User created successfully!');
        await fetchUsers();
        setIsModalOpen(false);
        form.resetFields();
      }

    } catch (error) {
      console.error('Create user error:', error);

      if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else if (error.response?.status === 409) {
        message.error('Email already exists');
      } else {
        message.error('Failed to create user. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Show delete confirmation modal
  const showDeleteModal = (user) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  // Cancel delete
  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
    setUserToDelete(null);
  };

  // Delete user function
  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    setDeleteLoading(true);

    try {
      const response = await axios.delete(`/api/users/${userToDelete.id}`);

      if (response.data.success) {
        message.success(`User "${userToDelete.name}" deleted successfully!`);

        // Remove user from local state
        setUsers(users.filter(user => user.id !== userToDelete.id));

        // Close modal
        setIsDeleteModalOpen(false);
        setUserToDelete(null);
      }

    } catch (error) {
      console.error('Delete user error:', error);

      if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else if (error.response?.status === 404) {
        message.error('User not found or already deleted');
      } else {
        message.error('Failed to delete user. Please try again.');
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  // Helper function to map role to role_id
  const getRoleId = (role) => {
    const roleMap = {
      'Admin': 1,
      'User': 2,
      'viewer': 3
    };
    return roleMap[role] || 2;
  };

  // Three-dot menu items for each user
  const getMenuItems = (user) => [
    {
      key: 'delete',
      label: 'Delete',
      danger: true,
      onClick: () => showDeleteModal(user)
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>User Management</h2>
        <button className="btn-primary" onClick={showModal}>
          + Add New User
        </button>
      </div>

      <div className="table-container">
        {fetchingUsers ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <p style={{ marginTop: '20px', color: '#666' }}>Loading users...</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Gender</th>
                <th>Role</th>
                <th>Superset Role</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                    No users found
                  </td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td style={{ textTransform: 'capitalize' }}>{user.gender}</td>
                    <td>
                      <span className={`role-badge role-${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{user.supersetRole}</td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <Dropdown
                        menu={{ items: getMenuItems(user) }}
                        trigger={['click']}
                        placement="bottomRight"
                      >
                        <Button
                          icon={<MoreOutlined />}
                          style={{ border: 'none' }}
                        />
                      </Dropdown>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Create User Modal */}
      <Modal
        title="Create New User"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        width={500}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateUser}
          autoComplete="off"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[
              { required: true, message: 'Please enter user name' },
              { min: 3, message: 'Name must be at least 3 characters' }
            ]}
          >
            <Input placeholder="Enter full name" size="large" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input placeholder="user@example.com" size="large" />
          </Form.Item>

          <Form.Item
            label="Gender"
            name="gender"
            rules={[{ required: true, message: 'Please select gender' }]}
          >
            <Select placeholder="Select gender" size="large">
              <Option value="male">Male</Option>
              <Option value="female">Female</Option>
              <Option value="other">Other</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: 'Please select a role' }]}
          >
            <Select placeholder="Select system role" size="large">
              {systemRoles.map(role => (
                <Select.Option key={role.system_role_id} value={role.name}>
                  {role.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Superset Role"
            name="supersetRole"
            rules={[{ required: true, message: 'Please select a superset role' }]}
          >
            <Select placeholder="Select superset role" size="large" loading={supersetRoles.length === 0}>
              {supersetRoles.map(role => (
                <Option key={role.role_id} value={role.name}>
                  {role.name}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: 'Please enter password' },
              { min: 6, message: 'Password must be at least 6 characters' }
            ]}
          >
            <Input.Password placeholder="Enter password" size="large" />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: 'Please confirm password' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm password" size="large" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <Button onClick={handleCancel} size="large">
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                size="large"
              >
                Create User
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ExclamationCircleOutlined style={{ color: '#ff4d4f', fontSize: '22px' }} />
            <span>Delete User</span>
          </div>
        }
        open={isDeleteModalOpen}
        onCancel={handleDeleteCancel}
        width={500}
        footer={[
          <Button key="cancel" size="large" onClick={handleDeleteCancel}>
            Cancel
          </Button>,
          <Button
            key="delete"
            danger
            size="large"
            loading={deleteLoading}
            onClick={handleDeleteUser}
          >
            Delete
          </Button>
        ]}
      >
        {userToDelete && (
          <div style={{ padding: '10px 0' }}>
            <p style={{ fontSize: '15px', marginBottom: '10px' }}>
              Are you sure you want to delete <strong>{userToDelete.name}</strong>?
            </p>
            <p style={{ color: '#666', fontSize: '14px', marginBottom: '15px' }}>
              Email: <strong>{userToDelete.email}</strong>
            </p>
            <p style={{ color: '#ff4d4f', fontSize: '13px', backgroundColor: '#fff2f0', padding: '10px', borderRadius: '4px', border: '1px solid #ffccc7' }}>
              ⚠️ This action cannot be undone.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default UsersPage;