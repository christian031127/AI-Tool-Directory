const mongoose = require('mongoose');

const ToolSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    category: { type: String, required: true },
    icon: { type: String, required: true },
    url: { type: String, required: true },
    tags: [String],
    isTrending: { type: Boolean, default: false }
});

module.exports = mongoose.model('Tool', ToolSchema);