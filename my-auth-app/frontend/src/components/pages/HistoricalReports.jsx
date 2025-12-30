
import { useState, useEffect, useRef } from 'react';
import { Spin, Empty, message, Modal, Tag } from 'antd';
import { FileTextOutlined, CloseOutlined, FilterOutlined } from '@ant-design/icons';
import 'antd/dist/reset.css';
import axios from 'axios';
import '../../styles/SupersetModal.css';
import { embedSupersetDashboard, getDashboardInfo, convertToRLS } from '../../services/supersetService';

function HistoricalReports({ user }) {
  const [dashboards, setDashboards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDashboard, setSelectedDashboard] = useState(null);
  const [embeddingLoading, setEmbeddingLoading] = useState(false);
  const [userRole, setUserRole] = useState(null);
  
  const dashboardContainerRef = useRef(null);

  useEffect(() => {
    if (user?.user_id) {
      fetchHistoricalReports();
    }
  }, [user?.user_id]);

  const fetchHistoricalReports = async () => {
    setLoading(true);
    try {
      console.log('Fetching historical reports for user:', user.user_id);
      
      const response = await axios.get(`/api/historical-reports/${user.user_id}`);
      
      if (response.data.success) {
        setDashboards(response.data.dashboards);
        setUserRole(response.data.userRole);
        console.log('Historical reports fetched:', response.data.dashboards.length);
      }
    } catch (error) {
      console.error('Failed to fetch historical reports:', error);
      
      if (error.response?.status === 404) {
        message.error('User not found or has no role assigned');
      } else if (error.response?.data?.message) {
        message.error(error.response.data.message);
      } else {
        message.error('Failed to load historical reports');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewDashboard = async (dashboard) => {
    console.log('=== VIEW BUTTON CLICKED ===');
    console.log('Dashboard:', dashboard);
    
    setSelectedDashboard(dashboard);
    setModalVisible(true);
    setEmbeddingLoading(true);
    
    // Wait for modal and container to be ready
    setTimeout(async () => {
      console.log('=== STARTING EMBED PROCESS ===');
      console.log('Container ref:', dashboardContainerRef.current);
      
      if (!dashboardContainerRef.current) {
        console.error('ERROR: Container ref is null!');
        message.error('Failed to initialize dashboard container');
        setEmbeddingLoading(false);
        return;
      }
      
      try {
        const dashboardId = dashboard.dashboard_id;
        const reportConfigurations = dashboard.report_configurations || [];
        
        // Step 1: Get dashboard UUID and dataset IDs
        console.log('Step 1: Fetching dashboard info...');
        const { uuid, datasetIds } = await getDashboardInfo(dashboardId);
        console.log('✓ UUID:', uuid);
        console.log('✓ Dataset IDs:', datasetIds);
        
        // Step 2: Convert report configurations to RLS format
        console.log('Step 2: Converting report configurations to RLS...');
        const rlsRules = convertToRLS(reportConfigurations, datasetIds);
        console.log('✓ RLS Rules:', rlsRules);
        
        // Step 3: Embed dashboard with RLS filters
        console.log('Step 3: Embedding dashboard with RLS...');
        await embedSupersetDashboard(uuid, dashboardContainerRef.current, rlsRules);
        
        console.log('=== EMBED COMPLETE ===');
        
        if (rlsRules.length > 0) {
          message.success(`Dashboard loaded with ${rlsRules.length} filter(s) applied`);
        } else {
          message.success('Dashboard loaded successfully');
        }
      } catch (error) {
        console.error('=== EMBED FAILED ===');
        console.error('Error:', error);
        message.error(`Failed to load dashboard: ${error.message}`);
      } finally {
        setEmbeddingLoading(false);
      }
    }, 500);
  };

  const handleCloseModal = () => {
    console.log('=== CLOSING MODAL ===');
    setModalVisible(false);
    setSelectedDashboard(null);
    setEmbeddingLoading(false);
    
    // Clear the container
    if (dashboardContainerRef.current) {
      dashboardContainerRef.current.innerHTML = '';
    }
  };

  // Render report configurations as tags
  const renderReportConfigurations = (configs) => {
    if (!configs || configs.length === 0) {
      return <Tag color="default">No filters</Tag>;
    }

    return configs.map((config, index) => {
      const values = Array.isArray(config.values) 
        ? config.values.join(', ') 
        : config.values;
      return (
        <Tag 
          key={index} 
          color="blue" 
          icon={<FilterOutlined />}
          style={{ marginBottom: '4px' }}
        >
          {config.filter_by}: {values}
        </Tag>
      );
    });
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Historical Reports</h2>
        {userRole && (
          <Tag color="purple" style={{ fontSize: '0.9rem', padding: '4px 12px' }}>
            Role: {userRole}
          </Tag>
        )}
      </div>

      {loading ? (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '400px' 
        }}>
          <Spin size="large" />
          <p style={{ marginTop: '20px', color: '#666', fontSize: '1rem' }}>
            Loading historical reports...
          </p>
        </div>
      ) : dashboards.length === 0 ? (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '400px' 
        }}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div>
                <p style={{ fontSize: '1.1rem', color: '#666', marginBottom: '8px' }}>
                  No Historical Reports Available
                </p>
                <p style={{ fontSize: '0.9rem', color: '#999' }}>
                  You don't have access to any historical reports yet.
                </p>
              </div>
            }
          />
        </div>
      ) : (
        <div className="reports-grid">
          {dashboards.map(dashboard => (
            <div key={dashboard.dashboard_id} className="report-card">
              <div className="report-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileTextOutlined style={{ fontSize: '1.2rem', color: '#1890ff' }} />
                  <h3>{dashboard.dashboard_name}</h3>
                </div>
                <span className="status-badge status-completed">Available</span>
              </div>
              
              <div className="report-details">
                <p>
                  <strong>Dashboard ID:</strong> {dashboard.dashboard_id}
                </p>
                <p>
                  <strong>Type:</strong> Historical Report
                </p>
                
                {/* Report Configurations */}
                <div style={{ marginTop: '12px' }}>
                  <strong style={{ display: 'block', marginBottom: '6px' }}>
                    Report Filters:
                  </strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    {renderReportConfigurations(dashboard.report_configurations)}
                  </div>
                </div>
              </div>
              
              <div className="report-actions">
                <button 
                  className="btn-small"
                  onClick={() => handleViewDashboard(dashboard)}
                >
                  View Dashboard
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dashboard Modal */}
      <Modal
        title={
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            paddingRight: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FileTextOutlined style={{ fontSize: '1.3rem', color: '#1890ff' }} />
              <span style={{ fontSize: '1.1rem', fontWeight: '600' }}>
                {selectedDashboard?.dashboard_name || 'Dashboard'}
              </span>
            </div>
            {selectedDashboard?.report_configurations && 
             selectedDashboard.report_configurations.length > 0 && (
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {renderReportConfigurations(selectedDashboard.report_configurations)}
              </div>
            )}
          </div>
        }
        open={modalVisible}
        onCancel={handleCloseModal}
        width="95vw"
        style={{ top: 20 }}
        styles={{
          body: { 
            padding: '20px',
            minHeight: '80vh',
            backgroundColor: '#ffffff'
          }
        }}
        footer={null}
        closeIcon={<CloseOutlined style={{ fontSize: '16px' }} />}
        destroyOnClose={false}
      >
        <div style={{ position: 'relative', minHeight: '75vh' }}>
          {/* Loading Overlay */}
          {embeddingLoading && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              zIndex: 10
            }}>
              <Spin size="large" />
              <p style={{ marginTop: '20px', color: '#666', fontSize: '1rem' }}>
                Applying filters and loading dashboard...
              </p>
            </div>
          )}
          
          {/* Dashboard Container - Always rendered */}
          <div 
            ref={dashboardContainerRef}
            style={{
              width: '100%',
              minHeight: '75vh',
              backgroundColor: '#ffffff',
              borderRadius: '8px'
            }}
          />
        </div>
      </Modal>
    </div>
  );
}

export default HistoricalReports;

