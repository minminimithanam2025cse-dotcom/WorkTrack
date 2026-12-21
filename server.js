require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

async function startServer() {
    await connectDB();

    const port = process.env.PORT || 8888;
    app.listen(port, () => {
        console.log(`Server is Running on Port ${port}`);
    });
}

startServer();
