/** @type {import('next').NextConfig} */
const path = require('path');

// Import server initialization function
let initializeServer;
try {
  // This will only work after the server is built
  if (process.env.NODE_ENV === 'production') {
    const server = require('./dist/server');
    initializeServer = server.default;
  }
} catch (e) {
  // Server initialization module not available yet
}

// Initialize server-side functionality in production
if (initializeServer && process.env.NODE_ENV === 'production') {
  initializeServer();
}

const nextConfig = {
  // Update to use turbopack instead of the deprecated turbo setting
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  // Add TypeScript configuration to ignore build errors
  typescript: {
    // Dangerously allow production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['localhost', 'your-domain.com'],
    formats: ['image/webp', 'image/avif'],
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
        ],
      },
    ]
  },
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Optimize bundle size
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, 'src'),
    }
    
    if (!dev && !isServer) {
      // Bundle analyzer for production builds
      if (process.env.ANALYZE === 'true') {
        const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer')
        config.plugins.push(
          new BundleAnalyzerPlugin({
            analyzerMode: 'static',
            openAnalyzer: false,
          })
        )
      }
    }
    
    return config
  },
}

module.exports = nextConfig
