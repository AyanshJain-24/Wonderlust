const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const userSchema = new Schema({
    email : {
        type : String,
        required : true,
    },
});

// CHANGE THIS LINE:
userSchema.plugin(passportLocalMongoose.default); 
// If that still fails, try: userSchema.plugin(passportLocalMongoose.default);

module.exports = mongoose.model("User" , userSchema);