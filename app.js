if(process.env.NODE_ENV != "Production"){
    require('dotenv').config()
}

console.log(process.env)

const { coordinates } = require("@maptiler/client");
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const path = require("path");
const methodOverride = require("method-override");
const engine = require('ejs-mate');
const wrapAsync = require("./utils/wrapasync.js");
const ExpressError = require("./utils/ExpressError.js");
const { listingschema, reviewSchema } = require("./Schema.js");
const Review = require("./models/review.js");
const session = require("express-session");
const connectMongo = require('connect-mongo'); // We import it neutrally
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listings_route = require("./routes/listings.js");
const reviews_route = require("./routes/review.js");
const user_route = require("./routes/user.js");

const Mongoose_URL = "mongodb://127.0.0.1:27017/wanderlust";

const dbURL = process.env.ATLASDB_URL;
console.log("Database URL:", dbURL);

main().then(() => {
    console.log("Connected to db");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(dbURL);
}


app.set('view engine', 'ejs');
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs', engine);
app.use(express.static(path.join(__dirname, "/public")));

let store;

// This "if" statement automatically detects which version your computer is stuck on
if (typeof connectMongo === 'function') {
    // If your computer has the OLD Version 3 installed, it runs this:
    const MongoStore = connectMongo(session);
    store = new MongoStore({
        url: dbURL,
        secret: process.env.SECRET,
        touchAfter: 24 * 3600
    });
    console.log("Using connect-mongo Version 3 (Legacy Mode)");
} else {
    // If your computer has the NEW Version 4+ installed, it runs this:
    // We check for '.default' just in case Node v22 is wrapping the module weirdly
    const MongoStore = connectMongo.default || connectMongo;
    store = MongoStore.create({
        mongoUrl: dbURL,
        crypto: {
            secret: process.env.SECRET,
        },
        touchAfter: 24 * 3600
    });
    console.log("Using connect-mongo Version 4+ (Modern Mode)");
}

// IMPORTANT: Fix the error listener
store.on("error", (err) => { 
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOption = {
    store: store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
}

app.use(session(sessionOption));
// --- NEW VISITOR TRACKING MIDDLEWARE ---
app.use((req, res, next) => {
    // Collect the surprise info
    const info = {
        browser: req.headers["user-agent"],
        ip: req.ip || req.headers["x-forwarded-for"],
        device: req.headers["sec-ch-ua-platform"] || "Unknown",
        language: req.headers["accept-language"],
        arrival: new Date().toLocaleString()
    };

    // Save it to the session - connect-mongo will automatically save this to Atlas!
    req.session.visitorData = info;

    // Optional: Log it to your terminal so you see it live
    console.log(`[SURPRISE] New visitor from ${info.device} using ${info.ip}`);
    
    next();
});
// ---------------------------------------
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error"); // Add this line
    res.locals.currUser = req.user;
    next();
});

app.get("/demouser", async (req, res) => {
    let fakeUser = new User({
        email: "student04@gmail.com",
        username: "Ayansh-Jain",
    });

    let registerUser = await User.register(fakeUser , "helloworld");
    res.send(registerUser);

});

app.use("/listing", listings_route);
app.use("/listing/:id/reviews", reviews_route);
app.use("/", user_route);


// app.get('/', (req, res) => {
//     res.send("HI , I am root");
// });



app.all("*path", (req, res, next) => {
    next(new ExpressError(404, "Page nahi mila"));
});

app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong!" } = err;
    // Pass currUser explicitly so the navbar doesn't crash the error page
    res.status(statusCode).render("listings/error.ejs", { 
        message, 
        err, 
        currUser: req.user || null 
    });
});

app.listen(3000, () => {
    console.log("Server is listening to port 3000");
});

