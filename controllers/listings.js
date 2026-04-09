const Listing = require("../models/listing.js");
const maptilerClient = require('@maptiler/client');
maptilerClient.config.apiKey = process.env.MAP_TOKEN;

module.exports.indexPage = async (req, res, next) => {
    const allListings = await Listing.find({});
    res.render('listings/index.ejs', { allListings });
};

module.exports.renderNewForm = (req, res) => {
    // let {title , description , URL , price , location , country} = req.body;
    res.render('listings/new.ejs');
};

module.exports.showlisting = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate("owner")
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        });

    // 1. Check if listing is null
    if (!listing) {
        req.flash("error", "The listing you are looking for does not exist!");
        return res.redirect("/listing"); // Return early so the rest of the code doesn't run
    }

    // 2. Only if listing exists, render the page
    res.render("listings/listing.ejs", { listing });
};

// Make sure the name is EXACTLY 'createListing'
// Look for this function in your controller
module.exports.createListing = async (req, res) => {
    // 1. Get the geocoding result
    const query = req.body.listing.location;
    const result = await maptilerClient.geocoding.forward(query, { limit: 1 });

    const newListing = new Listing(req.body.listing);
    
    // 2. Set the owner and image
    newListing.owner = req.user._id;
    let url = req.file.path;
    let filename = req.file.filename;
    newListing.image = { url, filename };

    // 3. CORRECT WAY: Save coordinates to 'geometry'
    // This assumes your Model has a 'geometry' field as we discussed
    newListing.geometry = result.features[0].geometry; 

    let SaveListing = await newListing.save();
    console.log(SaveListing); // Check your terminal to see if 'geometry' exists now
    
    req.flash("success", "New Listing Created!");
    res.redirect("/listing"); 
};

module.exports.renderEditform = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error", "Listing you requested does not exist" );
        res.redirect("/listing");
    }

    let OriginalImageUrl = listing.image.url;
    OriginalImageUrl = OriginalImageUrl.replace("/upload" , "/upload/w_250");
    res.render('listings/edit.ejs', { listing , OriginalImageUrl});
};

module.exports.updatelisting = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    // CHANGE THIS LINE:
    res.redirect(`/listing/${id}`); 
};

module.exports.destroylisting = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    
    req.flash("success", "Listing Deleted!"); // Recommended: Add a flash message
    res.redirect("/listing"); // <--- MAKE SURE THIS MATCHES YOUR app.use PATH
};
