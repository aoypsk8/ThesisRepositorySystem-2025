const cloudinary = require('cloudinary')
          
cloudinary.config({ 
  cloud_name: 'XXXXXXXXX', 
  api_key: 'XXXXXXXXX', 
  api_secret: 'XXXXXXXXX' 
});
module.exports = cloudinary;
