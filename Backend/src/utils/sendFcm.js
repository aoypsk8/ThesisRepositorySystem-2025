const { GoogleAuth } = require('google-auth-library');
const axios = require('axios');

const PROJECT_ID = 'thesisnoti';

const path = require('path');
const SERVICE_ACCOUNT_FILE = path.join(__dirname, './thesisnoti-firebase-adminsdk-fbsvc-3f6a24cf79.json');



async function getAccessToken() {
  const auth = new GoogleAuth({
    keyFile: SERVICE_ACCOUNT_FILE,
    scopes: ['https://www.googleapis.com/auth/firebase.messaging']
  });
  const client = await auth.getClient();
  const tokenResponse = await client.getAccessToken();
  return tokenResponse.token;
}

async function sendFcmNotification(title, body) {
  const accessToken = await getAccessToken();
  const url = `https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`;

  const headers = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json; UTF-8'
  };

  const payload = {
    message: {
      topic: "all",
      notification: {
        title,
        body
      }
    }
  };

  try {
    const response = await axios.post(url, payload, { headers });
    console.log(`✅ FCM push sent: ${response.status}`);
    console.log(response.data);
  } catch (err) {
    console.error(`❌ FCM push failed:`, err.response ? err.response.data : err.message);
  }
}
sendFcmNotification("TITLE","BODY");
module.exports = sendFcmNotification;
