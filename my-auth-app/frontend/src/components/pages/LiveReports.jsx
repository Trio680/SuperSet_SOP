// import { useState, useEffect } from 'react';
// import { Spin, Empty, message } from 'antd';
// import { DashboardOutlined } from '@ant-design/icons';
// import 'antd/dist/reset.css';
// import axios from 'axios';

// function LiveReports({ user }) {
//   const [dashboards, setDashboards] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (user?.user_id) {
//       fetchLiveReports();
//     }
//   }, [user?.user_id]);

//   const fetchLiveReports = async () => {
//     setLoading(true);
//     try {
//       console.log('Fetching live reports for user:', user.user_id);
      
//       const response = await axios.get(`/api/live-reports/${user.user_id}`);
      
//       if (response.data.success) {
//         setDashboards(response.data.dashboards);
//         console.log('Live reports fetched:', response.data.dashboards.length);
//       }
//     } catch (error) {
//       console.error('Failed to fetch live reports:', error);
      
//       if (error.response?.status === 404) {
//         message.error('User not found or has no role assigned');
//       } else if (error.response?.data?.message) {
//         message.error(error.response.data.message);
//       } else {
//         message.error('Failed to load live reports');
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const formatDate = (dateString) => {
//     const date = new Date(dateString);
//     return date.toLocaleDateString('en-US', {
//       year: 'numeric',
//       month: 'short',
//       day: 'numeric'
//     });
//   };

//   const getCurrentTime = () => {
//     return new Date().toLocaleTimeString('en-US', {
//       hour: '2-digit',
//       minute: '2-digit',
//       second: '2-digit'
//     });
//   };

//   return (
//     <div className="page-container">
//       <div className="page-header">
//         <h2>Live Reports</h2>
//         <div className="live-indicator">
//           <span className="pulse-dot"></span>
//           <span>Live</span>
//         </div>
//       </div>

//       {loading ? (
//         <div style={{ 
//           display: 'flex', 
//           flexDirection: 'column',
//           justifyContent: 'center', 
//           alignItems: 'center', 
//           minHeight: '400px' 
//         }}>
//           <Spin size="large" />
//           <p style={{ marginTop: '20px', color: '#666', fontSize: '1rem' }}>
//             Loading live reports...
//           </p>
//         </div>
//       ) : dashboards.length === 0 ? (
//         <div style={{ 
//           display: 'flex', 
//           justifyContent: 'center', 
//           alignItems: 'center', 
//           minHeight: '400px' 
//         }}>
//           <Empty
//             image={Empty.PRESENTED_IMAGE_SIMPLE}
//             description={
//               <div>
//                 <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '8px' }}>
//                   No Live Reports Available
//                 </p>
//                 <p style={{ fontSize: '0.9rem', color: '#999' }}>
//                   You don't have access to any live reports yet.
//                 </p>
//               </div>
//             }
//           />
//         </div>
//       ) : (
//         <div className="reports-grid">
//           {dashboards.map(dashboard => (
//             <div key={dashboard.dashboard_id} className="report-card">
//               <div className="report-header">
//                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
//                   <DashboardOutlined style={{ fontSize: '1.2rem', color: '#52c41a' }} />
//                   <h3>{dashboard.dashboard_name}</h3>
//                 </div>
//                 <span className="status-badge status-live">Live</span>
//               </div>
//               <div className="report-details">
//                 <p>
//                   <strong>Dashboard ID:</strong> {dashboard.dashboard_id}
//                 </p>
//                 <p>
//                   <strong>Created Date:</strong> {formatDate(dashboard.created_at)}
//                 </p>
//                 <p>
//                   <strong>Type:</strong> Real-time Analytics
//                 </p>
//                 <p>
//                   <strong>Last Update:</strong> {getCurrentTime()}
//                 </p>
//               </div>
//               <div className="report-actions">
//                 <button 
//                   className="btn-small"
//                   onClick={() => {
//                     // TODO: Implement view logic later
//                     // Will use dashboard_id instead of slug
//                     console.log('View dashboard:', dashboard.dashboard_id);
//                     message.info(`Opening dashboard: ${dashboard.dashboard_name}`);
//                   }}
//                 >
//                   View
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default LiveReports;

/* import { useState, useRef } from 'react';
import { Modal, Tag } from 'antd';
import { DashboardOutlined, CloseOutlined } from '@ant-design/icons';
import 'antd/dist/reset.css';
import GrafanaEmbed from './GrafanaEmbed';

function LiveReports({ user }) {
  const [modalVisible, setModalVisible] = useState(false);
  const grafanaContainerRef = useRef(null);

  
   const dashboard = {
    dashboard_id: 'grafana-analytics-001',
    dashboard_name: 'Real-time Analytics Dashboard',
    created_at: new Date().toISOString(),
    type: 'Real-time Analytics'
  }; 

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const handleViewDashboard = () => {
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Live Reports</h2>
        <div className="live-indicator">
          <span className="pulse-dot"></span>
          <span>Live</span>
        </div>
      </div>

      <div className="reports-grid">
        <div className="report-card">
          <div className="report-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <DashboardOutlined style={{ fontSize: '1.2rem', color: '#52c41a' }} />
              <h3>{dashboard.dashboard_name}</h3>
            </div>
            <span className="status-badge status-live">Live</span>
          </div>
          <div className="report-details">
            <p>
              <strong>Dashboard ID:</strong> {dashboard.dashboard_id}
            </p>
            <p>
              <strong>Created Date:</strong> {formatDate(dashboard.created_at)}
            </p>
            <p>
              <strong>Type:</strong> {dashboard.type}
            </p>
            <p>
              <strong>Last Update:</strong> {getCurrentTime()}
            </p>
          </div>
          <div className="report-actions">
            <button 
              className="btn-small"
              onClick={handleViewDashboard}
            >
              View Dashboard
            </button>
          </div>
        </div>
      </div>

     
      <Modal
        title={
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            paddingRight: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <DashboardOutlined style={{ fontSize: '1.3rem', color: '#52c41a' }} />
              <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                {dashboard.dashboard_name}
              </span>
            </div>
            <Tag color="success" style={{ margin: 0 }}>
              <span className="pulse-dot" style={{ marginRight: '6px' }}></span>
              Live
            </Tag>
          </div>
        }
        open={modalVisible}
        onCancel={handleCloseModal}
        width="95vw"
        style={{ top: 20 }}
        styles={{
          body: { 
            padding: 0,
            minHeight: '80vh',
            backgroundColor: '#000000'
          }
        }}
        footer={null}
        closeIcon={<CloseOutlined style={{ fontSize: '16px' }} />}
        destroyOnClose={true}
      >
        <div 
          ref={grafanaContainerRef}
          style={{
            width: '100%',
            height: '80vh',
            backgroundColor: '#000000',
            position: 'relative'
          }}
        >
          <GrafanaEmbed />
        </div>
      </Modal>
    </div>
  );
}

export default LiveReports; */

/* import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Modal, Tag, Spin, Empty, message } from 'antd';
import { DashboardOutlined, CloseOutlined } from '@ant-design/icons';
import GrafanaEmbed from './GrafanaEmbed';

function LiveReports() {
  const [dashboards, setDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const grafanaContainerRef = useRef(null);

  // ⚠️ TEST CREDENTIALS (DO NOT USE IN PROD)
  const GRAFANA_USERNAME = 'admin';
  const GRAFANA_PASSWORD = 'Admin@123';

  useEffect(() => {
    console.log('[LiveReports] Page loaded');
    loginAndFetchDashboards();
  }, []);

  const loginAndFetchDashboards = async () => {
    try {
      console.log('[STEP 1] Logging into Grafana...');

      // STEP 1: LOGIN
      await axios.post(
        'http://192.168.9.116:3000/login',
        {
          user: GRAFANA_USERNAME,
          password: GRAFANA_PASSWORD
        },
        {
          withCredentials: true
        }
      );

      console.log('[STEP 1] Login successful');

      // STEP 2: FETCH DASHBOARDS
      console.log('[STEP 2] Fetching dashboards');

      const response = await axios.get(
        'http://192.168.9.116:3000/api/search?type=dash-db',
        {
          withCredentials: true
        }
      );

      console.log('[STEP 2] Dashboards received:', response.data);

      const formatted = response.data.map(d => ({
        dashboard_id: d.id,
        dashboard_name: d.title,
        url: d.url,
        uid: d.uid,
        folder: d.folderTitle || null,
        dashboard_type: 'live reports'
      }));

      setDashboards(formatted);

    } catch (error) {
      console.error('[ERROR] Grafana auth or fetch failed:', error.response || error);
      message.error('Grafana login or dashboard fetch failed');
    } finally {
      setLoading(false);
    }
  };

  const openDashboard = (dashboard) => {
    setSelectedDashboard(dashboard);
    setModalVisible(true);
  };

  const closeDashboard = () => {
    setModalVisible(false);
    setSelectedDashboard(null);
  };

  return (
    <div className="page-container">

      <div className="page-header">
        <h2>Live Reports</h2>
        <Tag color="green">Live</Tag>
      </div>

      {loading ? (
        <Spin size="large" />
      ) : dashboards.length === 0 ? (
        <Empty description="No Grafana Dashboards Found" />
      ) : (
        <div className="reports-grid">
          {dashboards.map(dashboard => (
            <div key={dashboard.dashboard_id} className="report-card">

              <div className="report-header">
                <DashboardOutlined style={{ color: '#52c41a' }} />
                <h3>{dashboard.dashboard_name}</h3>
              </div>

              <button
                className="btn-small"
                onClick={() => openDashboard(dashboard)}
              >
                View Dashboard
              </button>

            </div>
          ))}
        </div>
      )}

      <Modal
        title={selectedDashboard?.dashboard_name}
        open={modalVisible}
        onCancel={closeDashboard}
        footer={null}
        width="95vw"
        closeIcon={<CloseOutlined />}
        destroyOnClose
      >
        {selectedDashboard && (
          <div ref={grafanaContainerRef} style={{ height: '80vh' }}>
            <GrafanaEmbed url={selectedDashboard.url} />
          </div>
        )}
      </Modal>

    </div>
  );
}

export default LiveReports;
 */

/* import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { Modal, Spin, Empty } from 'antd';
import GrafanaEmbed from './GrafanaEmbed';

function LiveReports({ user }) {
  const [liveDashboards, setLiveDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDashboard, setSelectedDashboard] = useState(null);

  
  const hasFetched = useRef(false);

  
  const userId =
    user?.id ||
    user?.user_id ||
    Number(localStorage.getItem('userId'));

  console.log('👤 Current userId:', userId);

  useEffect(() => {
    console.log('🔄 useEffect triggered');

    if (!userId) {
      console.warn('⚠️ userId not available, skipping fetch');
      return;
    }

    if (hasFetched.current) {
      console.warn('⚠️ Fetch already done, skipping');
      return;
    }

    hasFetched.current = true;
    fetchLiveReports(userId);
  }, [userId]);

  const fetchLiveReports = async (uid) => {
    try {
      console.log('🚀 Calling backend API...');
      console.log('➡️ URL:', `/api/live-reports/${uid}`);

      const response = await axios.get(`/api/live-reports/${uid}`);

      console.log('📥 Raw API Response:', response.data);

      if (
        response.data &&
        response.data.success &&
        Array.isArray(response.data.dashboards)
      ) {
        console.log(
          '✅ Dashboards count:',
          response.data.dashboards.length
        );

        if (response.data.dashboards.length === 0) {
          console.warn('⚠️ Backend returned EMPTY dashboard list');
        } else {
          console.table(response.data.dashboards);
        }

        setLiveDashboards(response.data.dashboards);
      } else {
        console.warn('❌ Unexpected API structure:', response.data);
      }

    } catch (error) {
      console.error('❌ API call failed:', error);
    } finally {
      setLoading(false);
      console.log('🟢 Loading finished');
    }
  };

  return (
    <div className="page-container">
      <h2>Live Reports</h2>

      {loading ? (
        <Spin />
      ) : liveDashboards.length === 0 ? (
        <Empty description="No Live Reports Assigned to Your Role" />
      ) : (
        <div className="reports-grid">
          {liveDashboards.map((dashboard) => (
            <div
              key={`live-${dashboard.dashboard_id}`}
              className="report-card"
              onClick={() => setSelectedDashboard(dashboard)}
            >
              <h3>{dashboard.dashboard_name}</h3>
              <p>Live Dashboard</p>
            </div>
          ))}
        </div>
      )}

    
      <Modal
        open={!!selectedDashboard}
        onCancel={() => setSelectedDashboard(null)}
        footer={null}
        width="95%"
        destroyOnHidden
      >
        {selectedDashboard && (
          <GrafanaEmbed grafanaUid={selectedDashboard.grafana_uid} />
        )}
      </Modal>
    </div>
  );
}

export default LiveReports;
 */


/* import { useEffect, useState } from 'react';
import { Spin, Empty, Modal, Tag } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import axios from 'axios';
import GrafanaEmbed from './GrafanaEmbed';
import '../../styles/SupersetModal.css';

function LiveReports({ user }) {
  const [liveDashboards, setLiveDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const [roleName, setRoleName] = useState(''); // ✅ NEW

  const userId =
    user?.id ||
    user?.user_id ||
    Number(localStorage.getItem('userId'));

 useEffect(() => {
  if (!userId) return;

  const fetchLiveReports = async () => {
    try {
      const response = await axios.get(`/api/live-reports/${userId}`);

      if (response.data?.success) {
        setLiveDashboards(response.data.dashboards || []);

        
        setRoleName(response.data.dashboards?.[0]?.user_role || 'N/A');
      }
    } catch (err) {
      console.error('Failed to fetch live reports', err);
    } finally {
      setLoading(false);
    }
  };

  fetchLiveReports();
}, [userId]);


  return (
    <div className="page-container">
     
      <div className="page-header">
        <h2>Live Reports</h2>

        <Tag color="purple" style={{ fontSize: '0.9rem', padding: '4px 12px' }}>
          Role: {roleName || 'N/A'}
        </Tag>
      </div>

      
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: '400px' }}>
          <Spin size="large" />
        </div>
      ) : liveDashboards.length === 0 ? (
        <Empty description="No Live Reports Assigned" />
      ) : (
        <div className="reports-grid">
          {liveDashboards.map((dashboard) => (
            <div key={dashboard.dashboard_id} className="report-card">
              <div className="report-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileTextOutlined style={{ fontSize: '1.2rem', color: '#1890ff' }} />
                  <h3>{dashboard.dashboard_name}</h3>
                </div>
                <span className="status-badge status-live">Live</span>
              </div>

              <div className="report-details">
                <p><strong>Dashboard ID:</strong> {dashboard.dashboard_id}</p>
                <p><strong>Type:</strong> Live Report</p>
              </div>

              <div className="report-actions">
                <button
                  className="btn-small"
                  onClick={() => setSelectedDashboard(dashboard)}
                >
                  View Dashboard
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

     
      <Modal
        open={!!selectedDashboard}
        onCancel={() => setSelectedDashboard(null)}
        footer={null}
        width="95%"
        style={{ top: 20 }}
        destroyOnClose
      >
        {selectedDashboard?.grafana_uid && (
          <GrafanaEmbed grafanaUid={selectedDashboard.grafana_uid} />
        )}
      </Modal>
    </div>
  );
}

export default LiveReports;
 */

import { useEffect, useState } from 'react';
import { Spin, Empty, Modal, Tag, Alert } from 'antd';
import { FileTextOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import axios from 'axios';
import GrafanaEmbed from './GrafanaEmbed';
import '../../styles/SupersetModal.css';

function LiveReports({ user }) {
  const [liveDashboards, setLiveDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const [roleName, setRoleName] = useState('');
  const [showIframe, setShowIframe] = useState(false);
  const [error, setError] = useState(null);

  const userId =
    user?.id ||
    user?.user_id ||
    Number(localStorage.getItem('userId'));

  const handleOpenDashboard = (dashboard) => {
    if (!dashboard.isAvailable) return;

    setSelectedDashboard(dashboard);

    setTimeout(() => {
      setShowIframe(true);
    }, 100);
  };

  useEffect(() => {
    if (!userId) return;

    const fetchLiveReports = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await axios.get(`/api/live-reports/${userId}`);

        if (response.data?.success) {
          setLiveDashboards(response.data.dashboards || []);
          setRoleName(response.data.dashboards?.[0]?.user_role || 'N/A');
        } else {
          setError('Unable to load live reports.');
        }
      } catch (err) {
        console.error('❌ Failed to fetch live reports:', err);
        setError('Failed to load live reports.');
      } finally {
        setLoading(false);
      }
    };

    fetchLiveReports();
  }, [userId]);

  return (
    <div className="page-container">
      {/* HEADER */}
      <div className="page-header">
        <h2>Live Reports</h2>
        <Tag color="purple">Role: {roleName || 'N/A'}</Tag>
      </div>

      {/* ERROR */}
      {error && (
        <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />
      )}

      {/* LOADING */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 400 }}>
          <Spin size="large" />
        </div>
      ) : liveDashboards.length === 0 ? (
        <Empty description="No Live Reports Assigned" />
      ) : (
        <div className="reports-grid">
          {liveDashboards.map((dashboard) => (
            <div
              key={dashboard.dashboard_id}
              className="report-card"
              style={!dashboard.isAvailable ? { opacity: 0.6 } : {}}
            >
              {/* HEADER */}
              <div className="report-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <FileTextOutlined
                    style={{
                      fontSize: '1.2rem',
                      color: dashboard.isAvailable ? '#1890ff' : '#ff4d4f'
                    }}
                  />
                  <h3>{dashboard.dashboard_name}</h3>
                </div>

                {/* ✅ STATUS BADGE */}
                <span className="status-badge status-live">Live</span>
              </div>

              {/* DETAILS */}
              <div className="report-details">
                <p><strong>Dashboard ID:</strong> {dashboard.dashboard_id}</p>
                <p><strong>Type:</strong> Live Report</p>
              </div>

              {/* ACTION */}
              <div className="report-actions">
                <button
                  className="btn-small"
                  disabled={!dashboard.isAvailable}
                  onClick={() => handleOpenDashboard(dashboard)}
                >
                  {dashboard.isAvailable ? 'View Dashboard' : 'Unavailable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL */}
      <Modal
        open={!!selectedDashboard}
        onCancel={() => {
          setSelectedDashboard(null);
          setShowIframe(false);
        }}
        footer={null}
        width="95%"
        destroyOnClose
      >
        {showIframe && selectedDashboard?.isAvailable ? (
          <GrafanaEmbed grafanaUid={selectedDashboard.grafana_uid} />
        ) : (
          <Empty description="Dashboard not available" />
        )}
      </Modal>
    </div>
  );
}

export default LiveReports;
