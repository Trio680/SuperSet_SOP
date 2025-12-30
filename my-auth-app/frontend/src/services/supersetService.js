// // // import axios from 'axios';
// // // import { embedDashboard } from "@superset-ui/embedded-sdk";

// // // // Superset configuration
// // // const SUPERSET_CONFIG = {
// // //   url: 'http://localhost:8080',
// // //   username: 'admin',
// // //   password: 'admin',
// // //   provider: 'db'
// // // };

// // // /**
// // //  * Get authentication token and guest token for a specific dashboard
// // //  * @param {string} dashboardId - UUID of the dashboard to embed
// // //  * @returns {Promise<string>} Guest token for embedding
// // //  */
// // // export async function getGuestToken(dashboardId) {
// // //   try {
// // //     console.log('=== Starting Superset Authentication ===');
// // //     console.log('Dashboard ID:', dashboardId);
// // //     console.log('Superset URL:', SUPERSET_CONFIG.url);
    
// // //     // Step 1: Login to get access token
// // //     const loginBody = {
// // //       password: SUPERSET_CONFIG.password,
// // //       provider: SUPERSET_CONFIG.provider,
// // //       refresh: true,
// // //       username: SUPERSET_CONFIG.username
// // //     };
    
// // //     const loginHeaders = {
// // //       headers: {
// // //         "Content-Type": "application/json"
// // //       }
// // //     };
    
// // //     const loginUrl = `${SUPERSET_CONFIG.url}/api/v1/security/login`;
// // //     console.log('Step 1: Attempting login to:', loginUrl);
// // //     console.log('Login username:', SUPERSET_CONFIG.username);
    
// // //     const loginResponse = await axios.post(
// // //       loginUrl,
// // //       loginBody,
// // //       loginHeaders
// // //     );
    
// // //     const accessToken = loginResponse.data.access_token;
// // //     console.log('✓ Step 1: Access token obtained successfully');
// // //     console.log('Access token (first 20 chars):', accessToken.substring(0, 20) + '...');
    
// // //     // Step 2: Get guest token for the specific dashboard
// // //     const guestTokenBody = {
// // //       resources: [
// // //         {
// // //           type: "dashboard",
// // //           id: dashboardId
// // //         }
// // //       ],
// // //       rls: [
// // //         // Row Level Security - commented out for now
// // //         // {
// // //         //     clause: "str_preffered_language='English'",
// // //         //     dataset: 25
// // //         // }
// // //       ],
// // //       user: {
// // //         username: SUPERSET_CONFIG.username,
// // //         first_name: "Embed",
// // //         last_name: "User"
// // //       }
// // //     };
    
// // //     const guestTokenHeaders = {
// // //       headers: {
// // //         "Content-Type": "application/json",
// // //         "Authorization": `Bearer ${accessToken}`
// // //       }
// // //     };
    
// // //     const guestTokenUrl = `${SUPERSET_CONFIG.url}/api/v1/security/guest_token/`;
// // //     console.log('Step 2: Fetching guest token from:', guestTokenUrl);
// // //     console.log('Guest token request body:', JSON.stringify(guestTokenBody, null, 2));
    
// // //     const guestTokenResponse = await axios.post(
// // //       guestTokenUrl,
// // //       guestTokenBody,
// // //       guestTokenHeaders
// // //     );
    
// // //     console.log('✓ Step 2: Guest token obtained successfully');
// // //     console.log('Guest token (first 20 chars):', guestTokenResponse.data.token.substring(0, 20) + '...');
// // //     console.log('=== Authentication Complete ===');
    
// // //     return guestTokenResponse.data.token;
// // //   } catch (error) {
// // //     console.error('=== Authentication Error ===');
// // //     console.error('Error details:', error);
// // //     console.error('Response status:', error.response?.status);
// // //     console.error('Response data:', error.response?.data);
// // //     throw new Error(
// // //       error.response?.data?.message || 
// // //       'Failed to authenticate with Superset'
// // //     );
// // //   }
// // // }

// // // /**
// // //  * Embed a Superset dashboard in a container
// // //  * @param {string} dashboardId - UUID of the dashboard to embed
// // //  * @param {HTMLElement} container - DOM element to mount the dashboard
// // //  * @returns {Promise<void>}
// // //  */
// // // export async function embedSupersetDashboard(dashboardId, container) {
// // //   try {
// // //     // Clear the container first
// // //     if (container) {
// // //       container.innerHTML = '';
// // //     }
    
// // //     // Get the guest token
// // //     const token = await getGuestToken(dashboardId);
    
// // //     // Embed the dashboard
// // //     await embedDashboard({
// // //       id: dashboardId,
// // //       supersetDomain: SUPERSET_CONFIG.url,
// // //       mountPoint: container,
// // //       fetchGuestToken: () => token,
// // //       dashboardUiConfig: { 
// // //         hideTitle: false,
// // //         hideChartControls: false,
// // //         hideTab: false,
// // //         // Force light theme
// // //         filters: {
// // //           visible: true,
// // //           expanded: false
// // //         }
// // //       }
// // //     });
    
// // //     // Style the iframe for light theme and proper sizing
// // //     setTimeout(() => {
// // //       const iframe = container.querySelector('iframe');
// // //       if (iframe) {
// // //         iframe.style.width = '100%';
// // //         iframe.style.minHeight = '80vh';
// // //         iframe.style.border = 'none';
// // //         iframe.style.borderRadius = '8px';
        
// // //         // Try to inject light theme styles (may be limited by iframe restrictions)
// // //         try {
// // //           const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
// // //           if (iframeDoc) {
// // //             const style = iframeDoc.createElement('style');
// // //             style.textContent = `
// // //               body {
// // //                 background-color: #ffffff !important;
// // //               }
// // //             `;
// // //             iframeDoc.head.appendChild(style);
// // //           }
// // //         } catch (e) {
// // //           console.log('Cannot inject styles into iframe (CORS restriction)');
// // //         }
// // //       }
// // //     }, 100);
    
// // //     console.log('Dashboard embedded successfully');
// // //   } catch (error) {
// // //     console.error('Error embedding dashboard:', error);
// // //     throw error;
// // //   }
// // // }

// // import axios from 'axios';
// // import { embedDashboard } from "@superset-ui/embedded-sdk";

// // // Superset configuration
// // const SUPERSET_CONFIG = {
// //   url: 'http://localhost:8080',
// //   username: 'admin',  // Changed from 'embed_user' to match actual login
// //   password: 'admin',
// //   provider: 'db'
// // };

// // /**
// //  * Get authentication token and guest token for a specific dashboard
// //  * @param {string} dashboardId - UUID of the dashboard to embed
// //  * @returns {Promise<string>} Guest token for embedding
// //  */
// // export async function getGuestToken(dashboardId) {
// //   try {
// //     console.log('=== Starting Superset Authentication ===');
// //     console.log('Dashboard ID:', dashboardId);
// //     console.log('Superset URL:', SUPERSET_CONFIG.url);
    
// //     // Step 1: Login to get access token and CSRF token
// //     const loginBody = {
// //       password: SUPERSET_CONFIG.password,
// //       provider: SUPERSET_CONFIG.provider,
// //       refresh: true,
// //       username: SUPERSET_CONFIG.username
// //     };
    
// //     const loginHeaders = {
// //       headers: {
// //         "Content-Type": "application/json"
// //       },
// //       withCredentials: true
// //     };
    
// //     const loginUrl = `${SUPERSET_CONFIG.url}/api/v1/security/login`;
// //     console.log('Step 1: Attempting login to:', loginUrl);
// //     console.log('Login username:', SUPERSET_CONFIG.username);
    
// //     const loginResponse = await axios.post(
// //       loginUrl,
// //       loginBody,
// //       loginHeaders
// //     );
    
// //     console.log('Login response data:', loginResponse.data);
    
// //     const accessToken = loginResponse.data.access_token;
// //     const csrfToken = loginResponse.data.csrf_token;
// //     console.log('✓ Step 1: Access token obtained successfully');
// //     console.log('Access token (first 20 chars):', accessToken.substring(0, 20) + '...');
// //     console.log('✓ CSRF token from response:', csrfToken);
    
// //     // Step 1.5: Get CSRF token from a GET request if not in login response
// //     let finalCsrfToken = csrfToken;
// //     if (!csrfToken) {
// //       console.log('No CSRF token in login response, fetching from /api/v1/security/csrf_token/');
// //       try {
// //         const csrfResponse = await axios.get(
// //           `${SUPERSET_CONFIG.url}/api/v1/security/csrf_token/`,
// //           {
// //             headers: {
// //               "Authorization": `Bearer ${accessToken}`
// //             },
// //             withCredentials: true
// //           }
// //         );
// //         finalCsrfToken = csrfResponse.data.result;
// //         console.log('✓ CSRF token fetched from csrf_token endpoint:', finalCsrfToken);
// //       } catch (csrfError) {
// //         console.error('Failed to fetch CSRF token:', csrfError);
// //       }
// //     }
    
// //     // Step 2: Get guest token for the specific dashboard
// //     const guestTokenBody = {
// //       resources: [
// //         {
// //           type: "dashboard",
// //           id: dashboardId
// //         }
// //       ],
// //       rls: [
// //         // Row Level Security - commented out for now
// //         // {
// //         //     clause: "str_preffered_language='English'",
// //         //     dataset: 25
// //         // }
// //       ],
// //       user: {
// //         username: SUPERSET_CONFIG.username,
// //         first_name: "Embed",
// //         last_name: "User"
// //       }
// //     };
    
// //     const guestTokenHeaders = {
// //       headers: {
// //         "Content-Type": "application/json",
// //         "Authorization": `Bearer ${accessToken}`,
// //         "X-CSRFToken": finalCsrfToken
// //       },
// //       withCredentials: true
// //     };
    
// //     const guestTokenUrl = `${SUPERSET_CONFIG.url}/api/v1/security/guest_token/`;
// //     console.log('Step 2: Fetching guest token from:', guestTokenUrl);
// //     console.log('Guest token request body:', JSON.stringify(guestTokenBody, null, 2));
// //     console.log('CSRF token being sent:', finalCsrfToken);
    
// //     const guestTokenResponse = await axios.post(
// //       guestTokenUrl,
// //       guestTokenBody,
// //       guestTokenHeaders
// //     );
    
// //     console.log('✓ Step 2: Guest token obtained successfully');
// //     console.log('Guest token (first 20 chars):', guestTokenResponse.data.token.substring(0, 20) + '...');
// //     console.log('=== Authentication Complete ===');
    
// //     return guestTokenResponse.data.token;
// //   } catch (error) {
// //     console.error('=== Authentication Error ===');
// //     console.error('Error details:', error);
// //     console.error('Response status:', error.response?.status);
// //     console.error('Response data:', error.response?.data);
// //     throw new Error(
// //       error.response?.data?.message || 
// //       'Failed to authenticate with Superset'
// //     );
// //   }
// // }

// // /**
// //  * Embed a Superset dashboard in a container
// //  * @param {string} dashboardId - UUID of the dashboard to embed
// //  * @param {HTMLElement} container - DOM element to mount the dashboard
// //  * @returns {Promise<void>}
// //  */
// // export async function embedSupersetDashboard(dashboardId, container) {
// //   try {
// //     console.log('=== Starting Dashboard Embed ===');
// //     console.log('Dashboard ID to embed:', dashboardId);
// //     console.log('Container element:', container);
    
// //     // Clear the container first
// //     if (container) {
// //       console.log('Clearing container...');
// //       container.innerHTML = '';
// //     } else {
// //       throw new Error('Container element is null or undefined');
// //     }
    
// //     // Get the guest token
// //     console.log('Fetching guest token...');
// //     const token = await getGuestToken(dashboardId);
// //     console.log('✓ Guest token received, proceeding to embed...');
    
// //     // Embed the dashboard
// //     console.log('Calling embedDashboard function...');
// //     await embedDashboard({
// //       id: dashboardId,
// //       supersetDomain: SUPERSET_CONFIG.url,
// //       mountPoint: container,
// //       fetchGuestToken: () => token,
// //       dashboardUiConfig: { 
// //         hideTitle: false,
// //         hideChartControls: false,
// //         hideTab: false,
// //         // Force light theme
// //         filters: {
// //           visible: true,
// //           expanded: false
// //         }
// //       }
// //     });
    
// //     console.log('✓ embedDashboard function completed');
    
// //     // Style the iframe for light theme and proper sizing
// //     setTimeout(() => {
// //       console.log('Applying iframe styles...');
// //       const iframe = container.querySelector('iframe');
// //       if (iframe) {
// //         console.log('✓ Iframe found, applying styles...');
// //         iframe.style.width = '100%';
// //         iframe.style.minHeight = '80vh';
// //         iframe.style.border = 'none';
// //         iframe.style.borderRadius = '8px';
        
// //         // Try to inject light theme styles (may be limited by iframe restrictions)
// //         try {
// //           const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
// //           if (iframeDoc) {
// //             const style = iframeDoc.createElement('style');
// //             style.textContent = `
// //               body {
// //                 background-color: #ffffff !important;
// //               }
// //             `;
// //             iframeDoc.head.appendChild(style);
// //             console.log('✓ Light theme styles injected');
// //           }
// //         } catch (e) {
// //           console.log('⚠ Cannot inject styles into iframe (CORS restriction) - this is normal');
// //         }
// //       } else {
// //         console.warn('⚠ No iframe found in container');
// //       }
// //     }, 100);
    
// //     console.log('=== Dashboard Embed Complete ===');
// //   } catch (error) {
// //     console.error('=== Dashboard Embed Error ===');
// //     console.error('Error details:', error);
// //     console.error('Error stack:', error.stack);
// //     throw error;
// //   }
// // }

// import axios from 'axios';
// import { embedDashboard } from "@superset-ui/embedded-sdk";

// // Superset configuration
// const SUPERSET_CONFIG = {
//   url: 'http://192.168.9.116:8088',
//   username: 'admin',
//   password: 'Admin@123',
//   provider: 'db'
// };

// /**
//  * Get dashboard UUID and datasets from Superset using dashboard ID
//  * @param {number} dashboardId - Integer dashboard ID
//  * @returns {Promise<{uuid: string, datasetIds: number[]}>} Dashboard UUID and dataset IDs
//  */
// export async function getDashboardInfo(dashboardId) {
//   try {
//     console.log('=== Fetching Dashboard Info ===');
//     console.log('Dashboard ID:', dashboardId);
    
//     // Step 1: Login to get access token
//     const loginBody = {
//       password: SUPERSET_CONFIG.password,
//       provider: SUPERSET_CONFIG.provider,
//       refresh: true,
//       username: SUPERSET_CONFIG.username
//     };
    
//     const loginHeaders = {
//       headers: {
//         "Content-Type": "application/json"
//       },
//       withCredentials: true
//     };
    
//     const loginUrl = `${SUPERSET_CONFIG.url}/api/v1/security/login`;
//     console.log('Step 1: Logging in to get access token...');
    
//     const loginResponse = await axios.post(loginUrl, loginBody, loginHeaders);
//     const accessToken = loginResponse.data.access_token;
//     console.log('✓ Access token obtained');
    
//     // Step 2: Fetch dashboard UUID
//     const dashboardUrl = `${SUPERSET_CONFIG.url}/api/v1/dashboard/${dashboardId}/embedded`;
//     console.log('Step 2: Fetching UUID from:', dashboardUrl);
    
//     const dashboardResponse = await axios.get(dashboardUrl, {
//       headers: {
//         "Authorization": `Bearer ${accessToken}`
//       },
//       withCredentials: true
//     });
    
//     const uuid = dashboardResponse.data.result.uuid;
//     console.log('✓ Dashboard UUID retrieved:', uuid);
    
//     // Step 3: Fetch dataset IDs
//     const datasetsUrl = `${SUPERSET_CONFIG.url}/api/v1/dashboard/${dashboardId}/datasets`;
//     console.log('Step 3: Fetching datasets from:', datasetsUrl);
    
//     const datasetsResponse = await axios.get(datasetsUrl, {
//       headers: {
//         "Authorization": `Bearer ${accessToken}`
//       },
//       withCredentials: true
//     });
    
//     const datasetIds = datasetsResponse.data.result.map(dataset => dataset.id);
//     console.log('✓ Dataset IDs retrieved:', datasetIds);
//     console.log('=== Dashboard Info Fetch Complete ===');
    
//     return { uuid, datasetIds };
    
//   } catch (error) {
//     console.error('=== Dashboard Info Fetch Error ===');
//     console.error('Error details:', error);
//     console.error('Response status:', error.response?.status);
//     console.error('Response data:', error.response?.data);
    
//     throw new Error(
//       error.response?.data?.message || 
//       `Failed to fetch dashboard info for ID ${dashboardId}`
//     );
//   }
// }

// /**
//  * Convert report configurations to RLS format
//  * @param {Array} reportConfigurations - Array of filter objects
//  * @param {Array} datasetIds - Array of dataset IDs to apply filters to
//  * @returns {Array} RLS rules in Superset format
//  */
// export function convertToRLS(reportConfigurations, datasetIds) {
//   if (!reportConfigurations || reportConfigurations.length === 0) {
//     console.log('No report configurations to convert');
//     return [];
//   }
  
//   console.log('=== Converting Report Configurations to RLS ===');
//   console.log('Report configurations:', reportConfigurations);
//   console.log('Dataset IDs:', datasetIds);
  
//   const rlsRules = [];
  
//   reportConfigurations.forEach(config => {
//     const { filter_by, values } = config;
    
//     // Handle array of values vs single value
//     let clause;
//     if (Array.isArray(values)) {
//       // Multiple values: "column IN ('value1', 'value2')"
//       const valuesList = values.map(v => `'${v}'`).join(', ');
//       clause = `${filter_by} IN (${valuesList})`;
//     } else {
//       // Single value: "column = 'value'"
//       clause = `${filter_by} = '${values}'`;
//     }
    
//     // Apply the same clause to all datasets
//     datasetIds.forEach(datasetId => {
//       rlsRules.push({
//         clause: clause,
//         dataset: datasetId
//       });
//     });
    
//     console.log(`✓ Created RLS rule: ${clause}`);
//   });
  
//   console.log('=== RLS Conversion Complete ===');
//   console.log('Total RLS rules created:', rlsRules.length);
  
//   return rlsRules;
// }

// /**
//  * Get authentication token and guest token for a specific dashboard with RLS
//  * @param {string} dashboardUUID - UUID of the dashboard to embed
//  * @param {Array} rlsRules - Array of RLS rules to apply
//  * @returns {Promise<string>} Guest token for embedding
//  */
// export async function getGuestToken(dashboardUUID, rlsRules = []) {
//   try {
//     console.log('=== Starting Superset Authentication ===');
//     console.log('Dashboard UUID:', dashboardUUID);
//     console.log('RLS Rules:', rlsRules);
//     console.log('Superset URL:', SUPERSET_CONFIG.url);
    
//     // Step 1: Login to get access token and CSRF token
//     const loginBody = {
//       password: SUPERSET_CONFIG.password,
//       provider: SUPERSET_CONFIG.provider,
//       refresh: true,
//       username: SUPERSET_CONFIG.username
//     };
    
//     const loginHeaders = {
//       headers: {
//         "Content-Type": "application/json"
//       },
//       withCredentials: true
//     };
    
//     const loginUrl = `${SUPERSET_CONFIG.url}/api/v1/security/login`;
//     console.log('Step 1: Attempting login to:', loginUrl);
    
//     const loginResponse = await axios.post(
//       loginUrl,
//       loginBody,
//       loginHeaders
//     );
    
//     const accessToken = loginResponse.data.access_token;
//     const csrfToken = loginResponse.data.csrf_token;
//     console.log('✓ Step 1: Access token obtained successfully');
//     console.log('✓ CSRF token from response:', csrfToken);
    
//     // Step 1.5: Get CSRF token from a GET request if not in login response
//     let finalCsrfToken = csrfToken;
//     if (!csrfToken) {
//       console.log('No CSRF token in login response, fetching from /api/v1/security/csrf_token/');
//       try {
//         const csrfResponse = await axios.get(
//           `${SUPERSET_CONFIG.url}/api/v1/security/csrf_token/`,
//           {
//             headers: {
//               "Authorization": `Bearer ${accessToken}`
//             },
//             withCredentials: true
//           }
//         );
//         finalCsrfToken = csrfResponse.data.result;
//         console.log('✓ CSRF token fetched from csrf_token endpoint:', finalCsrfToken);
//       } catch (csrfError) {
//         console.error('Failed to fetch CSRF token:', csrfError);
//       }
//     }
    
//     // Step 2: Get guest token for the specific dashboard with RLS
//     const guestTokenBody = {
//       resources: [
//         {
//           type: "dashboard",
//           id: dashboardUUID
//         }
//       ],
//       rls: rlsRules, // Apply RLS rules here
//       user: {
//         username: SUPERSET_CONFIG.username,
//         first_name: "Embed",
//         last_name: "User"
//       }
//     };
    
//     const guestTokenHeaders = {
//       headers: {
//         "Content-Type": "application/json",
//         "Authorization": `Bearer ${accessToken}`,
//         "X-CSRFToken": finalCsrfToken
//       },
//       withCredentials: true
//     };
    
//     const guestTokenUrl = `${SUPERSET_CONFIG.url}/api/v1/security/guest_token/`;
//     console.log('Step 2: Fetching guest token from:', guestTokenUrl);
//     console.log('Guest token request body:', JSON.stringify(guestTokenBody, null, 2));
    
//     const guestTokenResponse = await axios.post(
//       guestTokenUrl,
//       guestTokenBody,
//       guestTokenHeaders
//     );
    
//     console.log('✓ Step 2: Guest token obtained successfully');
//     console.log('Guest token (first 20 chars):', guestTokenResponse.data.token.substring(0, 20) + '...');
//     console.log('=== Authentication Complete ===');
    
//     return guestTokenResponse.data.token;
//   } catch (error) {
//     console.error('=== Authentication Error ===');
//     console.error('Error details:', error);
//     console.error('Response status:', error.response?.status);
//     console.error('Response data:', error.response?.data);
//     throw new Error(
//       error.response?.data?.message || 
//       'Failed to authenticate with Superset'
//     );
//   }
// }

// /**
//  * Embed a Superset dashboard in a container with RLS filters
//  * @param {string} dashboardUUID - UUID of the dashboard to embed
//  * @param {HTMLElement} container - DOM element to mount the dashboard
//  * @param {Array} rlsRules - Array of RLS rules to apply
//  * @returns {Promise<void>}
//  */
// export async function embedSupersetDashboard(dashboardUUID, container, rlsRules = []) {
//   try {
//     console.log('=== Starting Dashboard Embed ===');
//     console.log('Dashboard UUID to embed:', dashboardUUID);
//     console.log('Container element:', container);
//     console.log('RLS Rules to apply:', rlsRules);
    
//     // Clear the container first
//     if (container) {
//       console.log('Clearing container...');
//       container.innerHTML = '';
//     } else {
//       throw new Error('Container element is null or undefined');
//     }
    
//     // Get the guest token with RLS
//     console.log('Fetching guest token with RLS...');
//     const token = await getGuestToken(dashboardUUID, rlsRules);
//     console.log('✓ Guest token received, proceeding to embed...');
    
//     // Embed the dashboard
//     console.log('Calling embedDashboard function...');
//     await embedDashboard({
//       id: dashboardUUID,
//       supersetDomain: SUPERSET_CONFIG.url,
//       mountPoint: container,
//       fetchGuestToken: () => token,
//       dashboardUiConfig: { 
//         hideTitle: false,
//         hideChartControls: false,
//         hideTab: false,
//         filters: {
//           visible: true,
//           expanded: false
//         }
//       }
//     });
    
//     console.log('✓ embedDashboard function completed');
    
//     // Style the iframe for light theme and proper sizing
//     setTimeout(() => {
//       console.log('Applying iframe styles...');
//       const iframe = container.querySelector('iframe');
//       if (iframe) {
//         console.log('✓ Iframe found, applying styles...');
//         iframe.style.width = '100%';
//         iframe.style.minHeight = '80vh';
//         iframe.style.border = 'none';
//         iframe.style.borderRadius = '8px';
        
//         try {
//           const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
//           if (iframeDoc) {
//             const style = iframeDoc.createElement('style');
//             style.textContent = `
//               body {
//                 background-color: #ffffff !important;
//               }
//             `;
//             iframeDoc.head.appendChild(style);
//             console.log('✓ Light theme styles injected');
//           }
//         } catch (e) {
//           console.log('⚠ Cannot inject styles into iframe (CORS restriction) - this is normal');
//         }
//       } else {
//         console.warn('⚠ No iframe found in container');
//       }
//     }, 100);
    
//     console.log('=== Dashboard Embed Complete ===');
//   } catch (error) {
//     console.error('=== Dashboard Embed Error ===');
//     console.error('Error details:', error);
//     console.error('Error stack:', error.stack);
//     throw error;
//   }
// }



import axios from 'axios';
import { embedDashboard } from "@superset-ui/embedded-sdk";

// Superset configuration - USE PROXY
// Superset configuration
const SUPERSET_CONFIG = {
  url: '/superset',  // For API calls (proxy)
  embedUrl: 'http://192.168.9.116:8088',  // ← CHANGE BACK: Use real URL for iframe
  username: 'admin',
  password: 'Admin@123',
  provider: 'db'
};

// ============================================
// SHARED AXIOS INSTANCE (CRITICAL FOR COOKIES)
// ============================================

// Create a shared axios instance that maintains cookies
const supersetAxios = axios.create({
  baseURL: SUPERSET_CONFIG.url,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request/response interceptors for debugging
supersetAxios.interceptors.request.use(
  (config) => {
    console.log('🔵 Axios Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      headers: config.headers,
      data: config.data
    });
    return config;
  },
  (error) => {
    console.error('🔴 Request Error:', error);
    return Promise.reject(error);
  }
);

supersetAxios.interceptors.response.use(
  (response) => {
    console.log('🟢 Axios Response:', {
      status: response.status,
      url: response.config.url,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('🔴 Response Error:', {
      status: error.response?.status,
      url: error.config?.url,
      data: error.response?.data,
      headers: error.response?.headers
    });
    return Promise.reject(error);
  }
);

// ============================================
// SHARED AUTHENTICATION HELPER
// ============================================

/**
 * Get Superset access token (for use in other files)
 * Uses shared axios instance to maintain session
 * @returns {Promise<string>} Access token
 */
export async function getSupersetAccessToken() {
  try {
    const loginBody = {
      password: SUPERSET_CONFIG.password,
      provider: SUPERSET_CONFIG.provider,
      refresh: true,
      username: SUPERSET_CONFIG.username
    };
    
    const loginResponse = await supersetAxios.post('/api/v1/security/login', loginBody);
    
    return loginResponse.data.access_token;
    
  } catch (error) {
    console.error('❌ Failed to get access token:', error);
    throw new Error(
      error.response?.data?.message || 
      'Failed to authenticate with Superset'
    );
  }
}

// ============================================
// DASHBOARD INFO FETCHING
// ============================================

/**
 * Get dashboard UUID and datasets from Superset using dashboard ID
 * @param {number} dashboardId - Integer dashboard ID
 * @returns {Promise<{uuid: string, datasetIds: number[]}>} Dashboard UUID and dataset IDs
 */
export async function getDashboardInfo(dashboardId) {
  try {
    console.log('=== Fetching Dashboard Info ===');
    console.log('Dashboard ID:', dashboardId);
    
    // Get access token
    const accessToken = await getSupersetAccessToken();
    
    // Fetch dashboard UUID
    const dashboardResponse = await supersetAxios.get(
      `/api/v1/dashboard/${dashboardId}/embedded`,
      {
        headers: { "Authorization": `Bearer ${accessToken}` }
      }
    );
    
    const uuid = dashboardResponse.data.result.uuid;
    console.log('✓ Dashboard UUID retrieved:', uuid);
    
    // Fetch dataset IDs
    const datasetsResponse = await supersetAxios.get(
      `/api/v1/dashboard/${dashboardId}/datasets`,
      {
        headers: { "Authorization": `Bearer ${accessToken}` }
      }
    );
    
    const datasetIds = datasetsResponse.data.result.map(dataset => dataset.id);
    console.log('✓ Dataset IDs retrieved:', datasetIds);
    console.log('=== Dashboard Info Fetch Complete ===');
    
    return { uuid, datasetIds };
    
  } catch (error) {
    console.error('=== Dashboard Info Fetch Error ===');
    console.error('Error details:', error);
    console.error('Response status:', error.response?.status);
    console.error('Response data:', error.response?.data);
    
    throw new Error(
      error.response?.data?.message || 
      `Failed to fetch dashboard info for ID ${dashboardId}`
    );
  }
}

// ============================================
// RLS CONVERSION
// ============================================

/**
 * Convert report configurations to RLS format
 * @param {Array} reportConfigurations - Array of filter objects
 * @param {Array} datasetIds - Array of dataset IDs to apply filters to
 * @returns {Array} RLS rules in Superset format
 */
export function convertToRLS(reportConfigurations, datasetIds) {
  if (!reportConfigurations || reportConfigurations.length === 0) {
    console.log('No report configurations to convert');
    return [];
  }
  
  console.log('=== Converting Report Configurations to RLS ===');
  console.log('Report configurations:', reportConfigurations);
  console.log('Dataset IDs:', datasetIds);
  
  const rlsRules = [];
  
  reportConfigurations.forEach(config => {
    const { filter_by, values } = config;
    
    // Handle array of values vs single value
    let clause;
    if (Array.isArray(values)) {
      // Multiple values: "column IN ('value1', 'value2')"
      const valuesList = values.map(v => `'${v}'`).join(', ');
      clause = `${filter_by} IN (${valuesList})`;
    } else {
      // Single value or comma-separated string: convert to array first
      const valuesArray = values.toString().split(',').map(v => v.trim());
      
      if (valuesArray.length === 1) {
        // Single value: "column = 'value'"
        clause = `${filter_by} = '${valuesArray[0]}'`;
      } else {
        // Multiple values: "column IN ('value1', 'value2')"
        const valuesList = valuesArray.map(v => `'${v}'`).join(', ');
        clause = `${filter_by} IN (${valuesList})`;
      }
    }
    
    // Apply the same clause to all datasets
    datasetIds.forEach(datasetId => {
      rlsRules.push({
        clause: clause,
        dataset: datasetId
      });
    });
    
    console.log(`✓ Created RLS rule: ${clause}`);
  });
  
  console.log('=== RLS Conversion Complete ===');
  console.log('Total RLS rules created:', rlsRules.length);
  
  return rlsRules;
}

// ============================================
// GUEST TOKEN GENERATION
// ============================================

/**
 * Get guest token for a specific dashboard with RLS
 * @param {string} dashboardUUID - UUID of the dashboard to embed
 * @param {Array} rlsRules - Array of RLS rules to apply
 * @returns {Promise<string>} Guest token for embedding
 */
export async function getGuestToken(dashboardUUID, rlsRules = []) {
  try {
    console.log('=== Starting Guest Token Generation ===');
    console.log('Dashboard UUID:', dashboardUUID);
    console.log('Dashboard UUID type:', typeof dashboardUUID);
    console.log('RLS Rules:', JSON.stringify(rlsRules, null, 2));
    
    // Step 1: Login to get access token (using shared axios instance)
    const loginBody = {
      password: SUPERSET_CONFIG.password,
      provider: SUPERSET_CONFIG.provider,
      refresh: true,
      username: SUPERSET_CONFIG.username
    };
    
    console.log('Step 1: Logging in...');
    const loginResponse = await supersetAxios.post('/api/v1/security/login', loginBody);
    const accessToken = loginResponse.data.access_token;
    console.log('✓ Step 1: Access token obtained');
    
    // Step 2: Get CSRF token (using same session)
    console.log('Step 2: Fetching CSRF token...');
    const csrfResponse = await supersetAxios.get('/api/v1/security/csrf_token/', {
      headers: { "Authorization": `Bearer ${accessToken}` }
    });
    
    const csrfToken = csrfResponse.data.result;
    console.log('✓ Step 2: CSRF token obtained:', csrfToken);
    
    // Step 3: Prepare guest token request body
    const guestTokenBody = {
      resources: [
        {
          type: "dashboard",
          id: dashboardUUID  // Make sure this is a string (UUID format)
        }
      ],
      rls: rlsRules,  // Array of RLS rules
      user: {
        username: SUPERSET_CONFIG.username,
        first_name: "Embed",
        last_name: "User"
      }
    };
    
    console.log('Step 3: Preparing guest token request...');
    console.log('Guest token request body:', JSON.stringify(guestTokenBody, null, 2));
    console.log('Request headers:', {
      'Authorization': `Bearer ${accessToken.substring(0, 20)}...`,
      'X-CSRFToken': csrfToken,
      'Content-Type': 'application/json'
    });
    
    // Step 3: Get guest token with RLS (using same session)
    const guestTokenResponse = await supersetAxios.post(
      '/api/v1/security/guest_token/',
      guestTokenBody,
      {
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "X-CSRFToken": csrfToken
        }
      }
    );
    
    console.log('✓ Step 3: Guest token obtained successfully');
    console.log('Guest token response:', guestTokenResponse.data);
    console.log('=== Guest Token Generation Complete ===');
    
    return guestTokenResponse.data.token;
    
  } catch (error) {
    console.error('=== Guest Token Generation Error ===');
    console.error('Error details:', error);
    console.error('Response status:', error.response?.status);
    console.error('Response statusText:', error.response?.statusText);
    console.error('Response data:', JSON.stringify(error.response?.data, null, 2));
    console.error('Response headers:', error.response?.headers);
    console.error('Request data:', error.config?.data);
    
    // Log specific error from Superset
    if (error.response?.data?.errors) {
      console.error('Superset Errors:', error.response.data.errors);
    }
    if (error.response?.data?.message) {
      console.error('Superset Message:', error.response.data.message);
    }
    
    throw new Error(
      error.response?.data?.message || 
      error.response?.data?.errors?.[0]?.message ||
      'Failed to generate guest token'
    );
  }
}

// ============================================
// DASHBOARD EMBEDDING
// ============================================

/**
 * Embed a Superset dashboard in a container with RLS filters
 * @param {string} dashboardUUID - UUID of the dashboard to embed
 * @param {HTMLElement} container - DOM element to mount the dashboard
 * @param {Array} rlsRules - Array of RLS rules to apply
 * @returns {Promise<void>}
 */
export async function embedSupersetDashboard(dashboardUUID, container, rlsRules = []) {
  try {
    console.log('=== Starting Dashboard Embed ===');
    console.log('Dashboard UUID to embed:', dashboardUUID);
    console.log('Container element:', container);
    console.log('RLS Rules to apply:', rlsRules);
    
    // Clear the container first
    if (container) {
      console.log('Clearing container...');
      container.innerHTML = '';
    } else {
      throw new Error('Container element is null or undefined');
    }
    
    // Get the guest token with RLS (this creates a session)
    console.log('Fetching guest token with RLS...');
    const token = await getGuestToken(dashboardUUID, rlsRules);
    console.log('✓ Guest token received, proceeding to embed...');
    
    // Embed the dashboard - USE embedUrl (actual Superset URL) for iframe
    console.log('Calling embedDashboard function...');
    await embedDashboard({
      id: dashboardUUID,
      supersetDomain: SUPERSET_CONFIG.embedUrl,  // ← CHANGED: Use actual URL for iframe
      mountPoint: container,
      fetchGuestToken: () => token,
      dashboardUiConfig: { 
        hideTitle: false,
        hideChartControls: false,
        hideTab: false,
        filters: {
          visible: true,
          expanded: false
        }
      }
    });
    
    console.log('✓ embedDashboard function completed');
    
    // Style the iframe for light theme and proper sizing
    setTimeout(() => {
      console.log('Applying iframe styles...');
      const iframe = container.querySelector('iframe');
      if (iframe) {
        console.log('✓ Iframe found, applying styles...');
        iframe.style.width = '100%';
        iframe.style.minHeight = '80vh';
        iframe.style.border = 'none';
        iframe.style.borderRadius = '8px';
        
        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
          if (iframeDoc) {
            const style = iframeDoc.createElement('style');
            style.textContent = `
              body {
                background-color: #ffffff !important;
              }
            `;
            iframeDoc.head.appendChild(style);
            console.log('✓ Light theme styles injected');
          }
        } catch (e) {
          console.log('⚠ Cannot inject styles into iframe (CORS restriction) - this is normal');
        }
      } else {
        console.warn('⚠ No iframe found in container');
      }
    }, 100);
    
    console.log('=== Dashboard Embed Complete ===');
  } catch (error) {
    console.error('=== Dashboard Embed Error ===');
    console.error('Error details:', error);
    console.error('Error stack:', error.stack);
    throw error;
  }
}

export { SUPERSET_CONFIG };