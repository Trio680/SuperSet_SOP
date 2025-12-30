// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     port: 5173,
//     proxy: {
//       '/api': {
//         target: 'http://localhost:3000',
//         changeOrigin: true,
//       }
//     }
//   }
// })

// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     port: 5173,
//     proxy: {
//       '/api': {
//         target: 'http://localhost:3000',
//         changeOrigin: true,
//       },
//       // ADD THIS - Superset proxy
//       '/superset': {
//         target: 'http://192.168.9.116:8088',
//         changeOrigin: true,
//         secure: false,
//         rewrite: (path) => path.replace(/^\/superset/, '')
//       }
//     }
//   }
// })


import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/superset': {
        target: 'http://192.168.9.116:8088',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/superset/, ''),
        configure: (proxy, options) => {
          // Forward cookies on request
          proxy.on('proxyReq', (proxyReq, req, res) => {
            if (req.headers.cookie) {
              proxyReq.setHeader('cookie', req.headers.cookie);
            }
          });
          
          // Fix cookies on response
          proxy.on('proxyRes', (proxyRes, req, res) => {
            // Remove X-Frame-Options
            delete proxyRes.headers['x-frame-options'];
            
            // Fix Set-Cookie headers to work with localhost
            const setCookie = proxyRes.headers['set-cookie'];
            if (setCookie) {
              proxyRes.headers['set-cookie'] = setCookie.map(cookie => {
                return cookie
                  .replace(/Domain=[^;]+;?\s*/gi, '') // Remove domain restriction
                  .replace(/SameSite=\w+/gi, 'SameSite=Lax') // Set SameSite to Lax
                  .replace(/Secure;?\s*/gi, ''); // Remove Secure flag
              });
            }
          });
        }
      },
      '/static': {
        target: 'http://192.168.9.116:8088',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('proxyRes', (proxyRes, req, res) => {
            delete proxyRes.headers['x-frame-options'];
          });
        }
      },
      '/assets': {
        target: 'http://192.168.9.116:8088',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})