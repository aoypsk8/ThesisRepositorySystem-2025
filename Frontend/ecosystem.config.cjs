// ecosystem.config.js (ES module format)
export default {
  apps: [{
    name: 'AOY-TEST-FRP-4002',
    script: 'server.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 4002
    }
  }]
}
