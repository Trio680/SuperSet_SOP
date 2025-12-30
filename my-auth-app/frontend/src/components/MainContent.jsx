// function MainContent({ user, activePage }) {
//   const getPageTitle = () => {
//     const titles = {
//       'home': 'Dashboard',
//       // 'users': 'User Management',
//       'create-roles': 'Create Roles',
//       'historical-reports': 'Historical Reports',
//       'live-reports': 'Live Reports'
//     };
//     return titles[activePage] || 'Dashboard';
//   };

//   return (
//     <div className="main-content">
//       <div className="content-header">
//         <h1></h1>
//         <div className="header-info">
//           <span className="welcome-text">Welcome back, {user.name}!</span>
//         </div>
//       </div>
//       <div className="content-body">
//         {/* Content will be rendered here based on activePage */}
//         {activePage === 'home' && <HomePage user={user} />}
//         {activePage === 'users' && <UsersPage />}
//         {activePage === 'create-roles' && <CreateRolesPage user={user} />}
//         {activePage === 'historical-reports' && <HistoricalReports user={user} />}
//         {activePage === 'live-reports' && <LiveReports user={user} />}
//       </div>
//     </div>
//   );
// }

// // Import page components (we'll create these next)
// import HomePage from './pages/HomePage';
// import UsersPage from './pages/UsersPage';
// import CreateRolesPage from './pages/CreateRolesPage';
// import HistoricalReports from './pages/HistoricalReports';
// import LiveReports from './pages/LiveReports';

// export default MainContent;

import { useState, useRef, useEffect } from 'react';
import HomePage from './pages/HomePage';
import UsersPage from './pages/UsersPage';
import CreateRolesPage from './pages/CreateRolesPage';
import HistoricalReports from './pages/HistoricalReports';
import LiveReports from './pages/LiveReports';
import Logo from '../../src/assets/profile-icon.png'

function MainContent({ user, activePage, onLogout }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const getPageTitle = () => {
    const titles = {
      'home': 'Dashboard',
      'create-roles': 'Create Roles',
      'historical-reports': 'Historical Reports',
      'live-reports': 'Live Reports'
    };
    return titles[activePage] || 'Dashboard';
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="main-content">
      <div className="content-header">
        <h1></h1>
        <div className="header-info">
          <span className="welcome-text">Welcome back, {user.name}!</span>
          
          {/* User Dropdown */}
          <div className="user-dropdown" ref={dropdownRef}>
            <div 
              className="user-icon-trigger"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <img 
                src={Logo}
                alt="User Profile" 
                className="user-icon-img"
              />
            </div>
            
            {isDropdownOpen && (
              <div className="user-dropdown-menu">
                <div className="dropdown-user-info">
                  <div className="dropdown-user-name">{user.name}</div>
                  <div className="dropdown-user-email">{user.email}</div>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={handleLogout}>
                  <span className="dropdown-icon">🚪</span>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="content-body">
        {activePage === 'home' && <HomePage user={user} />}
        {activePage === 'users' && <UsersPage />}
        {activePage === 'create-roles' && <CreateRolesPage user={user} />}
        {activePage === 'historical-reports' && <HistoricalReports user={user} />}
        {activePage === 'live-reports' && <LiveReports user={user} />}
      </div>
    </div>
  );
}

export default MainContent;