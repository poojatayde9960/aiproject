const mongoose = require("mongoose")
const serviceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    hero: { type: String, required: true },
    location: {
        lat: { type: Number, required: false },
        lng: { type: Number, required: false },
    },
}, { timestamps: true })
module.exports = mongoose.model("service", serviceSchema) 