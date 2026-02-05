// const express = require("express");
// const router = express.Router();
// const { createCV, getAllCVs, generatePDF } = require("../controllers/cvController");

// // Create a new CV
// router.post("/", createCV);

// // Get all CVs (for table/list view)
// router.get("/", getAllCVs);

// // Generate PDF for a specific CV by ID
// router.get("/:id/pdf", generatePDF);

// router.get("/:id", getUserById);
// router.put("/:id", updateUser);

// module.exports = router;


const express = require("express");
const router = express.Router();

// Add getUserById and updateUser to the destructuring list below:
const { 
  createCV, 
  getAllCVs, 
  generatePDF, 
  getUserById, // <-- Add this
  updateUser   // <-- Add this
} = require("../controllers/cvController");

// Create a new CV
router.post("/", createCV);

// Get all CVs
router.get("/", getAllCVs);

// Get single CV by ID (Required for editing)
router.get("/:id", getUserById); 

// Update CV by ID
router.put("/:id", updateUser);

// Generate PDF
router.get("/:id/pdf", generatePDF);

module.exports = router;