/** @type {import('next').NextConfig} */
const nextConfig = {
  rewrites: async () => {
    return {
      beforeFiles: [
        {
          source: '/api/leads/:path*',
          destination: 'http://localhost:5000/api/leads/:path*'
        }
      ]
    };
  }
};

module.exports = nextConfig;
