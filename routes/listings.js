const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapasync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingschema } = require("../Schema.js");
const { isLoggedIn, isOwner } = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer')
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage })


const validatelisting = (req, res, next) => {
    let { error } = listingschema.validate(req.body);

    if (error) {
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400, errMsg);
    } else {
        next()
    }
}
// GET - Index: Show all listings
// POST - Create: Create new listing

router.route("/")
    .get(wrapAsync(listingController.indexPage))
    .post(
        isLoggedIn, 
        upload.single("listing[image]"), 
        validatelisting, 
        wrapAsync(listingController.createListing) // <--- Ensure this name matches the controller!
    );


// GET - New Form
router.get("/new", isLoggedIn, listingController.renderNewForm);


// GET - Show: Show specific listing (MUST come after /new)
// PUT - Update
// DELETE - Destroy

router.route("/:id")
    .get(wrapAsync(listingController.showlisting))
    .put(isLoggedIn,
         isOwner, 
         upload.single("listing[image]"),
         validatelisting,  
         wrapAsync(listingController.updatelisting))
    .delete(isLoggedIn, isOwner ,  wrapAsync(listingController.destroylisting));

// GET - Edit Form
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.renderEditform));

module.exports = router;