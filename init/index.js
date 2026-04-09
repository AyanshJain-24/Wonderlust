const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const Mongoose_URL = "mongodb://127.0.0.1:27017/wanderlust";

main().then(() => {
    console.log("Connected to db");
    initDB();
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(Mongoose_URL);
}

const initDB = async() => {
    await Listing.deleteMany({});
    await Listing.insertMany(initData.data);
    console.log("Data was initiaslized");
    mongoose.connection.close();
}

