const Listing = require("../models/listing.js");
const Review = require("../models/review.js");


module.exports.createReview = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    // Create new review from form data
    let newReview = new Review(req.body.review);

    newReview.author = req.user._id;
    console.log(newReview);

    // IMPORTANT: Push to the array
    listing.reviews.push(newReview);

    // Both must be saved!
    await newReview.save();
    await listing.save();

    console.log("New review saved");
    res.redirect(`/listing/${listing._id}`);
};

module.exports.destroyReview = async (req, res) => {
    let { id, reviewId } = req.params;

    // 1. Remove the review reference from the Listing's reviews array
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });

    // 2. Delete the actual Review from the Review collection
    await Review.findByIdAndDelete(reviewId);

    res.redirect(`/listing/${id}`);
};