const express = require('express');
const dotenv = require('dotenv');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const router = require('./src/routers/routes');
dotenv.config();
app.use(cors());
app.use(bodyParser.json()); 
app.use(bodyParser.json({ limit: '500mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '500mb', parameterLimit: 50000 }));


app.use("/api", router); 

app.listen(process.env.PORT, () => {
    console.log(`Server at http://localhost:${process.env.PORT}`);
});
