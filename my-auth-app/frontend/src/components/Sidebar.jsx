import { useState } from 'react';
import { AiFillHome } from 'react-icons/ai';        // Home
import { FaUsers } from 'react-icons/fa';           // Users
import { RiLockPasswordFill } from 'react-icons/ri'; // Roles / Lock
import { BsBarChartFill } from 'react-icons/bs';    // Reports



function Sidebar({ user, activePage, setActivePage, onLogout }) {
  const [reportsOpen, setReportsOpen] = useState(false);

  // Define menu structure based on role
  const getMenuItems = () => {
    const baseItems = [];

    // if (user.role === 'admin') {
    //   return [
    //     { id: 'home', label: 'Dashboard', icon: '🏠' },
    //     { id: 'users', label: 'Users', icon: '👥' },
    //     { id: 'create-roles', label: 'Create Roles', icon: '🔐' },
    //     {
    //       id: 'reports',
    //       label: 'Reports',
    //       icon: '📊',
    //       submenu: [
    //         { id: 'historical-reports', label: 'Historical Reports' },
    //         { id: 'live-reports', label: 'Live Reports' }
    //       ]
    //     }
    //   ];
    // } else {
    //   // user and viewer roles
    //   return [
    //     { id: 'home', label: 'Dashboard', icon: '🏠' },
    //     {
    //       id: 'reports',
    //       label: 'Reports',
    //       icon: '📊',
    //       submenu: [
    //         { id: 'historical-reports', label: 'Historical Reports' },
    //         { id: 'live-reports', label: 'Live Reports' }
    //       ]
    //     }
    //   ];
    // }


    if (user.role === 'admin') {
  return [
    { id: 'home', label: 'Dashboard', icon: <AiFillHome /> },
    { id: 'users', label: 'Users', icon: <FaUsers /> },
    { id: 'create-roles', label: 'Create Roles', icon: <RiLockPasswordFill /> },
    {
      id: 'reports',
      label: 'Reports',
      icon: <BsBarChartFill />,
      submenu: [
        { id: 'historical-reports', label: 'Historical Reports' },
        { id: 'live-reports', label: 'Live Reports' }
      ]
    }
  ];
} else {
  return [
    { id: 'home', label: 'Dashboard', icon: <AiFillHome /> },
    {
      id: 'reports',
      label: 'Reports',
      icon: <BsBarChartFill />,
      submenu: [
        { id: 'historical-reports', label: 'Historical Reports' },
        { id: 'live-reports', label: 'Live Reports' }
      ]
    }
  ];
}

  };

  const menuItems = getMenuItems();

  const handleMenuClick = (itemId) => {
    if (itemId === 'reports') {
      setReportsOpen(!reportsOpen);
    } else {
      setActivePage(itemId);
      setReportsOpen(false);
    }
  };

  return (
    <div className="sidebar">
      {/* Brand/Logo */}
      <div className="sidebar-brand">
  {/* <img src={logo} alt="InsightHub Logo" height="60" width="160" /> */}

        <h2>AgnoMetrics Pro</h2>
      </div>

      {/* User Info */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="user-details">
          <div className="user-name">{user.name}</div>
          <div className="user-role">{user.role}</div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <div key={item.id}>
            <div
              className={`nav-item ${activePage === item.id ? 'active' : ''} ${
                item.submenu ? 'has-submenu' : ''
              }`}
              onClick={() => handleMenuClick(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.submenu && (
                <span className="submenu-arrow">
                  {reportsOpen ? '▼' : '▶'}
                </span>
              )}
            </div>

            {/* Submenu */}
            {item.submenu && reportsOpen && (
              <div className="submenu">
                {item.submenu.map((subItem) => (
                  <div
                    key={subItem.id}
                    className={`submenu-item ${
                      activePage === subItem.id ? 'active' : ''
                    }`}
                    onClick={() => setActivePage(subItem.id)}
                  >
                    {subItem.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Logout Button */}
      {/* <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout}>
          <span className="nav-icon">🚪</span>
          <span>Logout</span>
        </button>
      </div> */}
    </div>
  );
}

export default Sidebar;