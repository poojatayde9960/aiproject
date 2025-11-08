

const router = require("express").Router()
const { addServices, getService, searchNearbyPlaces, deleteService } = require("../controllers/service.controller")

router
    .post("/addServices", addServices)
    .get("/getServices", getService)
    .delete("/deleteServices/:id", deleteService)
    .post("/searchNearbyPlaces", searchNearbyPlaces);
module.exports = router
