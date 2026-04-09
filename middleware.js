const Listing = require("./models/listing.js");
const Review = require("./models/review.js");

module.exports.isLoggedIn =  (req , res , next) => {
    if(!req.isAuthenticated()){
        req.session.redirectUrl = req.originalUrl;
        return res.redirect("/login")
    }
    next();
}

module.exports.saveRedirectUrl = (req, res, next) => {
    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner = async(req, res, next) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    
    // Use res.locals.currUser._id
    if(!listing.owner._id.equals(res.locals.currUser._id)){
        req.flash("error", "You don't have permission to do that"); // Good practice
        return res.redirect(`/listing/${id}`); // Added 'return' here
    }

    next();
}

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params; // id is Listing, reviewId is Review
    let review = await Review.findById(reviewId); // Use reviewId here!

    // Safety check: Does the review even exist?
    if (!review) {
        req.flash("error", "Review not found");
        return res.redirect(`/listing/${id}`);
    }

    // Use .author (to match your Review model)
    if (!review.author._id.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not the author of this review");
        return res.redirect(`/listing/${id}`);
    }

    next(); // Only move forward if everything is okay
};