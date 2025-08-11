// const { google } = require('google-auth-library');
// const axios = require('axios');

// // Replace with your service account JSON file path
// const SERVICE_ACCOUNT_FILE = 'thesisnoti-bfe825f2138d.json';
// const PROJECT_ID = 'thesisnoti'; // Your Firebase project ID

// // If sending to a device token (example)
// // const FCM_TOKEN = 'fm0zSpZnSBa2sK1abk1kK2:APA91bGp...';

// async function getAccessToken() {
//   const auth = new google.auth.GoogleAuth({
//     keyFile: SERVICE_ACCOUNT_FILE,
//     scopes: ['https://www.googleapis.com/auth/firebase.messaging']
//   });

//   const client = await auth.getClient();
//   const tokenResponse = await client.getAccessToken();
//   return tokenResponse.token;
// }

// async function sendPushNotification() {
//   const accessToken = await getAccessToken();
//   const url = `https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`;

//   const headers = {
//     Authorization: `Bearer ${accessToken}`,
//     'Content-Type': 'application/json; UTF-8'
//   };

//   // Payload for topic
//   const payload = {
//     message: {
//       topic: "all",
//       notification: {
//         title: "Broadcast",
//         body: "This is a push to everyone!"
//       }
//     }
//   };

//   // Payload for single device token (uncomment if you want to use this)
//   /*
//   const payload = {
//     message: {
//       token: FCM_TOKEN,
//       notification: {
//         title: "Hey Man",
//         body: "Currently I am testing notification. Go to sleep 🚀"
//       }
//     }
//   };
//   */

//   try {
//     const response = await axios.post(url, payload, { headers });
//     console.log(`✅ Status: ${response.status}`);
//     console.log(`✅ Response:`, response.data);
//   } catch (err) {
//     console.error(`❌ Error: ${err.response ? err.response.data : err.message}`);
//   }
// }

// sendPushNotification();
