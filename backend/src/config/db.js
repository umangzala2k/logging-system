const mongoose = require('mongoose');
require('dotenv').config();

/**
 * Establishes a connection to the MongoDB database using Mongoose.
 * It retrieves the MongoDB connection URI from the environment variables.
 * In case of a connection error, it logs the error and terminates the process.
 *
 * @async
 * @function connectDB
 * @throws {Error} If the connection to the database fails.
 */
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
};

module.exports = connectDB;
