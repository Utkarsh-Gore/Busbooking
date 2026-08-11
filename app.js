require('dotenv').config();//important info .env file madhe store karnar
const express = require("express");//start express
const path = require("path");//join path for views
const ejsMate = require("ejs-mate");//used for making boilerplate code
const mongoose=require("mongoose");//used to connect mongoDB
const app = express();
// Serve static files
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));//form content understand sahti
// Set EJS engine
app.engine("ejs", ejsMate);//boiler plate code
app.set("view engine", "ejs");//for rendering ejs file on engine
app.set("views", path.join(__dirname, "views"));//for views
const Bus=require("./models/busmodel");
const buses=require("./init/data");
const session=require("express-session");//store each session for user
const MongoStore = require('connect-mongo');//storing session data in MongoDB, making it persistent and scalable.
const flash=require("connect-flash");//for flash message
const passport = require("passport");//for authentication
const LocalStrategy = require("passport-local");
const User=require("./models/usermodel");
const {islogin}=require("./middleware");
const Book=require("./models/bookingmodel")
const QRCode = require("qrcode");//for generating qr
const Busw = require("./models/busmodel");
const listingcontrollers=require("./controllers/listing.js");
var methodOverride = require('method-override');//for delete booking
app.use(methodOverride('_method'));

// const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/busbooking')
.then(() => console.log('Connected!'));

// const mongoose = require("mongoose");
// const dburl = ;
// main()
// .then(()=>{
//   console.log("connected to DB");
// })
// .catch((err)=>{
//   console.log(err);
// })
// async function main(){
//   await mongoose.connect(dburl);
// }


app.use(session({
    secret:"mysecretsuperkey",
    resave: false,
    saveUninitialized: false,
}));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user; // HA ALL EJS FILE MADHE ACCESS HONAR
    next();
});

app.get("/", (req, res) => {
  res.redirect("/home");
});
app.get("/home", (req, res) => {
    res.render("index");
});
app.get("/addbus",islogin,(req,res)=>{
  res.render("listings/addbus.ejs");
})
app.post("/buses",listingcontrollers.addbus);
app.get("/logout",listingcontrollers.logout);
app.get("/show",listingcontrollers.toproute);
app.get('/search',listingcontrollers.search);
app.get("/show/:id",islogin,listingcontrollers.busdetail);
app.get("/show/:id/book", islogin, listingcontrollers.busbook);
app.post("/show/:id/book", islogin,listingcontrollers.busbookpost);
app.get("/show/:id/add-passenger", listingcontrollers.addpassenger);
app.post("/signup", listingcontrollers.postsignup);
// Confirm booking
app.post("/show/:id/payment", islogin,listingcontrollers.payment);
// Show all bookings for logged-in user
app.get("/mybookings", islogin, listingcontrollers.mybooking);
//show bookings
app.delete("/mybookings/:id", listingcontrollers.deletebooking);
app.get("/signup", (req, res) => {
    res.render("user/signup.ejs");
});
app.get("/login", (req, res) => {
    res.render("user/login.ejs");
});
app.get("/icon",(req,res)=>{
    res.render("listings/invite.ejs");
})
app.post("/login",passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }),listingcontrollers.postlogin);
app.get("/dus",(req,res)=>{
  res.render("listings/dus.ejs");
})
//error middleware
app.use((req,res,next)=>{
    res.render("listing/errorpage.ejs");
    next();
})

//error handlers
app.use(listingcontrollers.errorhandler);
// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
