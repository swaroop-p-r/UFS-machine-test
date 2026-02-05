const db = require("../db");
const PDFDocument = require("pdfkit");

// Create CV
exports.createCV = async (req, res) => {
  // Destructuring keys to match the Angular FormArray names exactly
  const { name, email, phone, summary, experiences, education, skills } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and email are required" });
  }

  try {
    // 1. Insert into users table
    const [userResult] = await db.promise().query(
      "INSERT INTO users (name, email, phone, summary) VALUES (?,?,?,?)",
      [name, email, phone, summary]
    );
    const userId = userResult.insertId;

    // 2. Insert experiences
    if (experiences && experiences.length > 0) {
      const expPromises = experiences.map(exp =>
        db.promise().query(
          "INSERT INTO experience (user_id, company, role, start_date, end_date) VALUES (?,?,?,?,?)",
          [userId, exp.company, exp.role, exp.start, exp.end]
        )
      );
      await Promise.all(expPromises);
    }

    // 3. Insert education (Handling the YEAR truncation error)
    if (education && education.length > 0) {
      const eduPromises = education.map(edu => {
        // Extract only the year from the date string to prevent truncation
        const startYear = edu.start ? new Date(edu.start).getFullYear() : null;
        const endYear = edu.end ? new Date(edu.end).getFullYear() : null;

        return db.promise().query(
          "INSERT INTO education (user_id, institution, degree, start_year, end_year) VALUES (?,?,?,?,?)",
          [userId, edu.college, edu.degree, startYear, endYear]
        );
      });
      await Promise.all(eduPromises);
    }

    // 4. Insert skills (Handling string input from Angular)
    if (skills) {
      // If your schema expects one row per skill, split by comma. 
      // If it's one row total, keep as is.
      await db.promise().query(
        "INSERT INTO skills (user_id, skill_name) VALUES (?,?)",
        [userId, skills]
      );
    }

    res.json({ message: "CV saved successfully", userId });
  } catch (err) {
    console.error("Database Error:", err);
    res.status(500).json({ error: "Failed to save CV" });
  }
};

// Get all CVs
exports.getAllCVs = async (req, res) => {
  try {
    // Use the correct column name from your schema (likely created_at)
    const [users] = await db.promise().query(
      "SELECT * FROM users ORDER BY id DESC"
    );
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch CVs" });
  }
};

// Generate PDF for CV
exports.generatePDF = async (req, res) => {
  const userId = req.params.id;

  try {
    const [users] = await db.promise().query("SELECT * FROM users WHERE id = ?", [userId]);
    if (!users.length) return res.status(404).json({ error: "User not found" });

    const user = users[0];
    const [experience] = await db.promise().query("SELECT * FROM experience WHERE user_id = ?", [userId]);
    const [education] = await db.promise().query("SELECT * FROM education WHERE user_id = ?", [userId]);
    const [skills] = await db.promise().query("SELECT * FROM skills WHERE user_id = ?", [userId]);

    const doc = new PDFDocument({ margin: 50, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${user.name}-CV.pdf"`);
    doc.pipe(res);

    const formatDate = (date) => {
      if (!date) return "Present";
      const d = new Date(date);
      return d.toLocaleString("default", { month: "short", year: "numeric" });
    };

    // PDF Layout
    doc.fontSize(22).text(user.name, { align: "center", underline: true });
    doc.moveDown(0.2);
    doc.fontSize(12).text(`${user.email} | ${user.phone}`, { align: "center" });
    doc.moveDown(1);

    if (user.summary) {
      doc.fontSize(14).text("Professional Summary", { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(12).text(user.summary);
      doc.moveDown(0.8);
    }

    if (experience.length) {
      doc.fontSize(14).text("Experience", { underline: true });
      doc.moveDown(0.3);
      experience.forEach(exp => {
        const start = formatDate(exp.start_date);
        const end = formatDate(exp.end_date);
        doc.fontSize(12).text(`${exp.role} at ${exp.company} (${start} - ${end})`, { bold: true });
        doc.moveDown(0.5);
      });
    }

    if (education.length) {
      doc.fontSize(14).text("Education", { underline: true });
      doc.moveDown(0.3);
      education.forEach(edu => {
        doc.fontSize(12).text(`${edu.degree} at ${edu.institution} (${edu.start_year} - ${edu.end_year})`);
      });
      doc.moveDown(0.5);
    }

    if (skills.length) {
      doc.fontSize(14).text("Skills", { underline: true });
      doc.moveDown(0.3);
      const skillList = skills.map(s => s.skill_name).join(", ");
      doc.fontSize(12).text(skillList);
    }

    doc.end();

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
};

// Get single user by ID
exports.getUserById = async (req, res) => {
  const userId = req.params.id;
  try {
    const [user] = await db.promise().query("SELECT * FROM users WHERE id = ?", [userId]);
    if (!user.length) return res.status(404).json({ error: "User not found" });

    const [experiences] = await db.promise().query("SELECT * FROM experience WHERE user_id = ?", [userId]);
    const [education] = await db.promise().query("SELECT * FROM education WHERE user_id = ?", [userId]);
    const [skills] = await db.promise().query("SELECT * FROM skills WHERE user_id = ?", [userId]);

    res.json({
      ...user[0],
      experiences,
      education,
      skills: skills[0]?.skill_name
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
}; // <--- MAKE SURE THIS BRACE IS HERE TO CLOSE THE FUNCTION

// Now updateUser is at the top level so it can be exported
exports.updateUser = async (req, res) => {
  const userId = req.params.id;
  const { name, email, phone, summary, skills } = req.body;
  try {
    await db.promise().query(
      "UPDATE users SET name=?, email=?, phone=?, summary=? WHERE id=?",
      [name, email, phone, summary, userId]
    );
    res.json({ message: "Updated successfully" });
  } catch (err) {
    res.status(500).send(err);
  }
};
