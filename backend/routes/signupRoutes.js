const express = require("express");
const router=express.Router()
const signupController = require("../controllers/signupController");
const requireConsent = require("../middleware/consentMiddleware");
router.post("/signup",requireConsent("account_creation"),signupController)
module.exports=router
