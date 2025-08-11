module.exports = {
  apps: [{
    name: 'AOY-TEST-FRP-4003',
    script: 'server.js',
    node_args: '--experimental-modules',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 4003
    }
  }]
}