const express = require("express");
const path = require("path");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const session = require("express-session");
const bodyParser = require("body-parser");
require("dotenv").config();
const { CODES, ADMIN_EMAILS } = require("./config");

const app = express();
const { User, School } = require("../models/userModel"); // Updated import

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "../public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "../views"));

// Session
app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 3600000 },
  })
);

// Auth Middleware
async function requireLogin(req, res, next) {
  if (!req.session.user) return res.redirect("/login");
  try {
    const fresh = await User.findById(req.session.user._id);
    if (!fresh) {
      req.session.destroy?.(() => {});
      return res.redirect("/login");
    }
    // If user has been flagged for forced logout (e.g. removed from school), destroy session
    if (fresh.forceLogout) {
      // clear the flag server-side so it doesn't cause immediate future issues
      fresh.forceLogout = false;
      await fresh.save();
      req.session.destroy(err => {});
      return res.redirect("/login");
    }
    // keep session user in sync
    req.session.user = fresh;
    next();
  } catch (err) {
    console.error('Error in requireLogin middleware:', err);
    return res.redirect('/login');
  }
}

// Admin middleware
function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'Admin') {
    return res.status(403).send('Access denied. Admin privileges required.');
  }
  next();
}

// School Representative middleware
async function requireSchoolRep(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  if (req.session.user.role !== 'School Representative') {
    return res.status(403).send('Access denied. School Representative only.');
  }
  // ensure the user is indeed the representative of the associated school
  if (!req.session.user.associatedSchool) return res.status(403).send('No associated school found.');
  const school = await School.findById(req.session.user.associatedSchool);
  if (!school) return res.status(404).send('Associated school not found.');
  if (!school.representative || school.representative.toString() !== req.session.user._id.toString()) {
    return res.status(403).send('Access denied. Not the representative of this school.');
  }
  // attach school to request for convenience
  req.school = school;
  next();
}

// ========== Public Routes (No login required) ==========

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Welcome_Page.html"));
});
app.get("/social", (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Social.html"));
});

// ========== Help and Support ==========
app.get("/contacts", (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Contacts.html"));
});
app.get("/LearnMdl", (req, res) => {
  res.sendFile(path.join(__dirname, "../Support/LearnMdl.html"));
});
app.get("/viewQuizRes", (req, res) => {
  res.sendFile(path.join(__dirname, "../Support/ViewQuizResults.html"));
});
app.get("/CreatingAcc", (req, res) => {
  res.sendFile(path.join(__dirname, "../Support/CreatingAccount.html"));
});
app.get("/TechIssues", (req, res) => {
  res.sendFile(path.join(__dirname, "../Support/TechIssues.html"));
});


// ========== EJS Pages ==========
app.get("/login", (req, res) => res.render("login"));
app.get("/signup", (req, res) => res.render("signup"));

// ========== Admin Routes ==========

// Admin schools page
app.get("/admin/schools", requireLogin, requireAdmin, (req, res) => {
  res.render("admin-schools");
});

// API: Get all schools
app.get("/api/admin/schools", requireLogin, requireAdmin, async (req, res) => {
  try {
    const schools = await School.find()
      .populate('representative', 'name email')
      .populate('teachers', 'name email')
      .populate('students', 'name email');

    const stats = {
      totalSchools: await School.countDocuments(),
      activeSchools: await School.countDocuments({ isActive: true }),
      totalRepresentatives: await User.countDocuments({ role: 'School Representative' }),
      totalTeachers: await User.countDocuments({ role: 'Teacher' })
    };

    res.json({ schools, stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch schools" });
  }
});

// API: Create new school
app.post("/api/admin/schools", requireLogin, requireAdmin, async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: "School name is required" });
    }

    // Generate unique school code
    const schoolCode = generateSchoolCode();
    
    const school = new School({
      name,
      code: schoolCode
    });

    await school.save();
    res.json({ school, message: "School created successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create school" });
  }
});

// API: Delete school
app.delete("/api/admin/schools/:id", requireLogin, requireAdmin, async (req, res) => {
  try {
    const school = await School.findByIdAndDelete(req.params.id);
    if (!school) {
      return res.status(404).json({ error: "School not found" });
    }
    res.json({ message: "School deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete school" });
  }
});

// Helper function to generate school code
function generateSchoolCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// ========== Protected Routes ==========

// ========== Art ==========
app.get("/art101", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Art/ART101.html"));
});
app.get("/art102", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Art/ART102.html"));
});
app.get("/art103", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Art/ART103.html"));
});
app.get("/art104", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Art/ART104.html"));
});
app.get("/art105", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Art/ART105.html"));
});
app.get("/art-hub", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Art_History_Hub.html"));
});

// ========== Chemistry ==========
app.get("/chem101", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Chemistry/CHEM101.html"));
});
app.get("/chem102", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Chemistry/CHEM102.html"));
});
app.get("/chem103", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Chemistry/CHEM103.html"));
});
app.get("/chem104", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Chemistry/CHEM104.html"));
});
app.get("/chem105", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Chemistry/CHEM105.html"));
});
app.get("/chem-hub", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Chemistry_Hub.html"));
});

// ========== Computer Science ==========
app.get("/cs101", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Computer Science/CS101.html"));
});
app.get("/cs102", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Computer Science/CS102.html"));
});
app.get("/cs103", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Computer Science/CS103.html"));
});
app.get("/cs104", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Computer Science/CS104.html"));
});
app.get("/cs105", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Computer Science/CS105.html"));
});
app.get("/cs-hub", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Computer_Science_Hub.html"));
});

// ========== IT ==========
app.get("/it101", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/IT/IT101.html"));
});
app.get("/it102", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/IT/IT102.html"));
});
app.get("/it103", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/IT/IT103.html"));
});
app.get("/it104", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/IT/IT104.html"));
});
app.get("/it105", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/IT/IT105.html"));
});
app.get("/it-hub", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Information_Technology_Hub.html"));
});

// ========== Physics ==========
app.get("/phy101", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Physics/PHY101.html"));
});
app.get("/phy102", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Physics/PHY102.html"));
});
app.get("/phy103", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Physics/PHY103.html"));
});
app.get("/phy104", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Physics/PHY104.html"));
});
app.get("/phy105", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Physics/PHY105.html"));
});
app.get("/phy-hub", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Physics_Hub.html"));
});

//========== Biology ==========
app.get("/bio101", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Biology/BIO101.html"));
});
app.get("/bio102", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Biology/BIO102.html"));
});
app.get("/bio103", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Biology/BIO103.html"));
});
app.get("/bio104", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Biology/BIO104.html"));
});
app.get("/bio105", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../Learning Modules/Biology/BIO105.html"));
});
app.get("/bio-hub", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Biology_Hub.html"));
});

// ========== Search Users ==========
app.get("/search-users", requireLogin, async (req, res) => {
  const query = req.query.q;
  if (!query) return res.json([]);

  const users = await User.find({
    name: { $regex: query, $options: "i" },
    _id: { $ne: req.session.user._id },
  }).limit(10);

  res.json(users);
});

// ========== Settings & Profile ==========
app.get("/settings", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../public/Settings.html"));
});
app.get("/home", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/User_Overview.html"));
});
app.get("/userinfo", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/UserInfo.html"));
});

// ========== Admin ==========
app.get("/admin", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Admin Dashboard.html"));
});

// ========== Home & Other Pages ==========
app.get("/homepage", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Home_Page.html"));
});
app.get("/contact", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/contacts.html"));
});
app.get("/profile", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id);
    if (!user) return res.redirect("/login");
    
    // Create profile data for rendering
    const profile = {
      pfp: user.profile?.pfp || '',
      username: user.name,
      followers: user.followers || '0',
      following: user.following || '0',
      friends: user.friends?.length || '0',
      aboutMe: user.profile?.aboutMe || 'A passionate learner exploring the world of knowledge on KnowVa.',
      pronouns: user.profile?.pronouns || '',
      bio: user.profile?.bio || `Hey there! I'm using KnowVa. My role is ${user.role || 'Student'}.`,
      location: user.profile?.location || '',
      twitter: user.profile?.twitter || '',
      github: user.profile?.github || '',
      instagram: user.profile?.instagram || '',
      discord: user.profile?.discord || '',
      facebook: user.profile?.facebook || '',
      youtube: user.profile?.youtube || '',
      website: user.profile?.website || '',
      interests: user.profile?.interests || ['Education', 'Technology', 'Science'],
    };
    
    res.render("profile", { user: req.session.user, profile });
  } catch (err) {
    console.error(err);
    res.redirect("/login");
  }
});

// ========== School Representative Management ==========
app.get('/school/manage', requireLogin, requireSchoolRep, async (req, res) => {
  try {
    // req.school attached by requireSchoolRep
    const school = await School.findById(req.school._id)
      .populate('teachers', 'name email role')
      .populate('students', 'name email role')
      .populate('representative', 'name email');

    res.render('school-manage', { user: req.session.user, school });
  } catch (err) {
    console.error('Error rendering school manage page:', err);
    res.status(500).send('Server error');
  }
});

// API: get school data for the representative
app.get('/api/school/manage', requireLogin, requireSchoolRep, async (req, res) => {
  try {
    const school = await School.findById(req.school._id)
      .populate('teachers', 'name email role')
      .populate('students', 'name email role')
      .populate('bannedUsers', 'name email');
    res.json({ school });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// API: update school codes (school code and teacher code)
app.post('/api/school/update-codes', requireLogin, requireSchoolRep, async (req, res) => {
  try {
    const { schoolCode, teacherCode } = req.body;
    const school = await School.findById(req.school._id);
    if (!school) return res.status(404).json({ error: 'School not found' });

    if (schoolCode) school.code = schoolCode;
    if (teacherCode) school.teacherCode = teacherCode;
    await school.save();
    res.json({ ok: true, school });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// API: remove a teacher or student from the school and ban them from rejoining
app.post('/api/school/remove-member', requireLogin, requireSchoolRep, async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'Missing userId' });

    const member = await User.findById(userId);
    if (!member) return res.status(404).json({ error: 'User not found' });

    const school = await School.findById(req.school._id);
    if (!school) return res.status(404).json({ error: 'School not found' });

    const memberIdStr = member._id.toString();
    let removed = false;

    // Remove from teachers
    school.teachers = (school.teachers || []).filter(id => id.toString() !== memberIdStr);
    // Remove from students
    school.students = (school.students || []).filter(id => id.toString() !== memberIdStr);

    // Add to bannedUsers (if not already)
    if (!school.bannedUsers) school.bannedUsers = [];
    if (!school.bannedUsers.find(id => id.toString() === memberIdStr)) {
      school.bannedUsers.push(member._id);
    }

    await school.save();

    // Update user to remove association and ban
    if (!member.bannedSchools) member.bannedSchools = [];
    if (!member.bannedSchools.find(id => id.toString() === school._id.toString())) {
      member.bannedSchools.push(school._id);
    }
    member.associatedSchool = null;
    member.schoolCode = null;
    member.forceLogout = true; // will cause immediate logout on next request
    await member.save();

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get("/social", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/social.html"));
});
app.get("/userinfo", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/UserInfo.html"));
});
app.get("/courses", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/LearningHub.html"));
});
app.get("/achievements", requireLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/Achievements.html"));
});

// ======== Friends Page ========
app.get("/friends", requireLogin, async (req, res) => {
  const user = await User.findById(req.session.user._id)
    .populate("friends", "name")
    .populate("friendRequestsReceived", "name");

  res.render("friends", { user });
});

// ======== Send Friend Request ========
app.post("/send-request", requireLogin, async (req, res) => {
  const fromUser = await User.findById(req.session.user._id);
  const toUser = await User.findOne({ name: req.body.friendName });

  if (!toUser) return res.send("User not found.");
  if (fromUser._id.equals(toUser._id)) return res.send("Cannot friend yourself.");
  if (fromUser.friends.includes(toUser._id)) return res.send("Already friends.");
  if (fromUser.friendRequestsSent.includes(toUser._id)) return res.send("Already sent request.");
  if (fromUser.friendRequestsReceived.includes(toUser._id)) return res.send("User sent you a request.");

  fromUser.friendRequestsSent.push(toUser._id);
  toUser.friendRequestsReceived.push(fromUser._id);

  await fromUser.save();
  await toUser.save();

  res.redirect("/friends");
});

// ======== Accept Friend Request ========
app.post("/accept-request", requireLogin, async (req, res) => {
  const receiver = await User.findById(req.session.user._id);
  const requester = await User.findById(req.body.requesterId);

  if (!receiver.friendRequestsReceived.includes(requester._id)) {
    return res.send("No request found.");
  }

  receiver.friends.push(requester._id);
  requester.friends.push(receiver._id);

  receiver.friendRequestsReceived = receiver.friendRequestsReceived.filter(id => !id.equals(requester._id));
  requester.friendRequestsSent = requester.friendRequestsSent.filter(id => !id.equals(receiver._id));

  await receiver.save();
  await requester.save();

  res.redirect("/friends");
});

// ======== Reject Friend Request ========
app.post("/reject-request", requireLogin, async (req, res) => {
  const receiver = await User.findById(req.session.user._id);
  const requester = await User.findById(req.body.requesterId);

  receiver.friendRequestsReceived = receiver.friendRequestsReceived.filter(id => !id.equals(requester._id));
  requester.friendRequestsSent = requester.friendRequestsSent.filter(id => !id.equals(receiver._id));

  await receiver.save();
  await requester.save();

  res.redirect("/friends");
});

// ========== Auth Logic ==========

// ✅ Enhanced Signup with role-based verification and school code support
app.post("/signup", async (req, res) => {
  const { email, username, password, school, role, verificationCode } = req.body;

  console.log("Signup attempt:", { email, username, school, role, verificationCode });

  if (!email || !username || !password || !school || !role || !verificationCode) {
    console.log("Missing fields");
    return res.render("signup", { error: "All fields are required." });
  }

  try {
    // Validate verification code based on role
    let isCodeValid = false;
    let schoolData = null;
    let usedSchoolCode = false;

    console.log("Checking verification code for role:", role);

    switch(role) {
      case 'Admin': 
        isCodeValid = (verificationCode === CODES.ADMIN);
        console.log("Admin code check:", { provided: verificationCode, expected: CODES.ADMIN, isValid: isCodeValid });
        if (!ADMIN_EMAILS.includes(email)) {
          console.log("Admin email not authorized:", email);
          return res.render("signup", { error: "This email is not authorized for admin access." });
        }
        break;
      
      case 'School Representative': 
        // Check both SCHOOL_REP code and school code
        schoolData = await School.findOne({ code: verificationCode });
        console.log("School Rep check:", { schoolData: !!schoolData, verificationCode });
        if (schoolData) {
          isCodeValid = true;
          usedSchoolCode = true;
          // Check if school already has a representative
          if (schoolData.representative) {
            console.log("School already has representative");
            return res.render("signup", { error: "This school already has a representative." });
          }
        } else {
          isCodeValid = (verificationCode === CODES.SCHOOL_REP);
          console.log("Using role code:", { provided: verificationCode, expected: CODES.SCHOOL_REP, isValid: isCodeValid });
        }
        break;
      
      case 'Teacher': 
        // Check school's code OR per-school teacherCode, and global TEACHER code
        schoolData = await School.findOne({ $or: [{ code: verificationCode }, { teacherCode: verificationCode }] });
        console.log("Teacher check:", { schoolData: !!schoolData, verificationCode });
        if (schoolData) {
          isCodeValid = true;
          usedSchoolCode = true;
        } else {
          isCodeValid = (verificationCode === CODES.TEACHER);
          console.log("Using role code:", { provided: verificationCode, expected: CODES.TEACHER, isValid: isCodeValid });
        }
        break;
      
      case 'Student': 
        // Students only need school code
        schoolData = await School.findOne({ code: verificationCode });
        console.log("Student check:", { schoolData: !!schoolData, verificationCode });
        if (schoolData) {
          isCodeValid = true;
          usedSchoolCode = true;
        } else {
          isCodeValid = false;
          console.log("Invalid school code for student");
        }
        break;
    }

    if (!isCodeValid) {
      console.log("Verification code invalid");
      return res.render("signup", { 
        error: role === 'Student' 
          ? "Invalid school code. Please check with your school administrator." 
          : "The verification code is incorrect." 
      });
    }

    console.log("Checking for existing user...");
    const existing = await User.findOne({ $or: [{ name: username }, { email }] });
    if (existing) {
      // If the user exists and the signup attempted to associate them with a school
      // that has previously banned them, block this.
      if (usedSchoolCode && schoolData && existing.bannedSchools && existing.bannedSchools.find(id => id.toString() === schoolData._id.toString())) {
        console.log("Existing user is banned from this school");
        return res.render("signup", { error: "This account is banned from joining the specified school." });
      }

      console.log("User already exists");
      return res.render("signup", { error: "User already exists." });
    }

    console.log("Hashing password...");
    const hashed = await bcrypt.hash(password, 10);

    console.log("Creating user document...");
    const user = new User({
      email,
      name: username,
      password: hashed,
      school,
  role,
  schoolCode: verificationCode,
  associatedSchool: schoolData ? schoolData._id : null,
  points: 2500,
  pointsHistory: [{ amount: 2500, reason: 'signup', date: new Date() }],
    });

    console.log("Saving user...");
    await user.save();
    res.redirect("/login");
  } catch (err) {
    console.error("SIGNUP ERROR DETAILS:", err);
    console.error("Error stack:", err.stack);
    res.render("signup", { error: `Error creating user: ${err.message}. Check your input and try again.` });
  }
});

app.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ name: req.body.username });
    if (!user) return res.render("login", { error: "User not found." });

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.render("login", { error: "Wrong password." });

    // Set session and redirect to the user's home overview
    req.session.user = user;
    return res.redirect("/home");
  } catch (err) {
    console.error(err);
    return res.render("login", { error: "Login failed. Please try again." });
  }
});

app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/home");
});

// ========== Debug Endpoints ==========

// Debug endpoint to check user data
app.get('/api/debug-user', requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id);
    
    res.json({
      userId: user._id,
      name: user.name,
      completedModules: user.completedModules || [],
      completedModulesCount: (user.completedModules || []).length,
      points: user.points,
      createdAt: user.createdAt
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check new user data
app.get('/api/check-new-user', requireLogin, async (req, res) => {
  const user = await User.findById(req.session.user._id);
  res.json({
    name: user.name,
    completedModules: user.completedModules,
    isArray: Array.isArray(user.completedModules),
    length: user.completedModules ? user.completedModules.length : 'null',
    createdAt: user.createdAt
  });
});

// Emergency reset for testing
app.post('/api/reset-user-modules', requireLogin, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.session.user._id, {
      $set: { 
        completedModules: [],
        points: 2500,
        badges: []
      }
    });
    res.json({ message: 'User modules reset successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TEMPORARY: Clean all users (remove this after testing)
app.post('/api/clean-all-users', async (req, res) => {
  try {
    const result = await User.deleteMany({});
    res.json({ 
      message: 'All users deleted successfully',
      deletedCount: result.deletedCount 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== API Routes ==========

// Simple API for user data
app.get("/api/me", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id).select(
      "name email points badges profile school"
    );

    let averageQuizScore = null;
    if (user.quizHistory && user.quizHistory.length > 0) {
      const avg = user.quizHistory.reduce((sum, q) => sum + (q.total > 0 ? (q.score / q.total) : 0), 0) / user.quizHistory.length;
      averageQuizScore = Math.round(avg * 100);
    }

    const normalizedCompleted = (user.completedModules || []).map(m => String(m || '').toLowerCase());

    res.json({
      name: user.name,
      email: user.email,
      points: user.points,
      badges: user.badges || [],
      badgeHistory: user.badgeHistory || [],
      profile: user.profile || {},
      school: user.school,
      completedModules: normalizedCompleted,
      quizHistory: user.quizHistory || [],
      averageQuizScore,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Dashboard stats
app.get("/api/dashboard", requireLogin, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id).select(
      "completedModules points badges"
    );

    const completedCount = (user.completedModules || []).length;
    const totalModules = 30;
    const completionRate = Math.round((completedCount / totalModules) * 100);
    const achievements = (user.badges || []).length;
    const studyTime = Math.floor(Math.random() * 100) + 10;

    res.json({
      completedModules: completedCount,
      completionRate,
      studyTime,
      achievements,
      totalModules,
      points: user.points || 0,
      badges: user.badges || []
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ========== FIXED COMPLETE MODULE ENDPOINT ==========

app.post("/api/complete-module", requireLogin, async (req, res) => {
  const rawModuleId = req.body.moduleId;
  if (!rawModuleId) return res.status(400).json({ error: "Missing moduleId" });
  
  // Normalize module id to lowercase
  const moduleId = String(rawModuleId || '').toLowerCase();

  console.log('🚨 ========== COMPLETE MODULE DEBUG START ==========');
  console.log('📥 Request received:', { 
    moduleId, 
    rawModuleId,
    body: req.body,
    userId: req.session.user._id 
  });

  try {
    // Get the current user
    const currentUser = await User.findById(req.session.user._id);
    if (!currentUser) {
      console.log('❌ User not found');
      return res.status(404).json({ error: "User not found" });
    }

    console.log('👤 User found:', {
      name: currentUser.name,
      completedModulesRaw: currentUser.completedModules,
      completedModulesType: typeof currentUser.completedModules,
      isArray: Array.isArray(currentUser.completedModules)
    });

    // Normalize stored module ids for case-insensitive comparison
    const completedModules = (currentUser.completedModules || []).map(m => {
      const normalized = String(m || '').toLowerCase();
      console.log(`   - Mapping: "${m}" -> "${normalized}"`);
      return normalized;
    });

    console.log('🔍 COMPARISON ANALYSIS:', {
      moduleIdToCheck: moduleId,
      storedModulesRaw: currentUser.completedModules,
      storedModulesNormalized: completedModules,
      isAlreadyCompleted: completedModules.includes(moduleId),
      exactMatch: completedModules.find(m => m === moduleId)
    });

    // Check if already completed
    if (completedModules.includes(moduleId)) {
      console.log('❌ RETURNING ALREADY COMPLETED - THIS SHOULD NOT HAPPEN FOR NEW USERS!');
      console.log('🚨 DEBUG INFO:', {
        rawModules: currentUser.completedModules,
        normalizedModules: completedModules,
        moduleId: moduleId
      });
      
      return res.json({
        alreadyCompleted: true,
        message: 'Module already completed',
        points: currentUser.points || 0,
        completedModules: currentUser.completedModules || [],
        debug: {
          normalized: completedModules,
          checkingFor: moduleId
        }
      });
    }

    console.log('✅ Module NOT completed, proceeding with completion...');

    // Get quiz results
    const score = typeof req.body.score === 'number' ? req.body.score : Number(req.body.score || 0);
    const totalQuestions = typeof req.body.totalQuestions === 'number' ? req.body.totalQuestions : Number(req.body.totalQuestions || 0);

    // Determine module reward
    const FULL_REWARD = 1000;
    let moduleAward = FULL_REWARD;
    if (totalQuestions > 0) {
      const pct = Math.round((score / totalQuestions) * 100);
      if (pct === 0) moduleAward = 0;
      else if (pct >= 76) moduleAward = 1000;
      else if (pct >= 51) moduleAward = 750;
      else moduleAward = 500;
    }

    console.log('💰 Award calculation:', { score, totalQuestions, moduleAward });

    // Award module points and add to completed modules
    const updated = await User.findByIdAndUpdate(
      req.session.user._id,
      {
        $inc: { points: moduleAward },
        $addToSet: { completedModules: moduleId },
        $push: { pointsHistory: { amount: moduleAward, reason: `module:${moduleId}`, date: new Date() } },
      },
      { new: true }
    ).select("points completedModules badges");

    console.log('✅ User updated successfully:', {
      newPoints: updated.points,
      newCompletedModules: updated.completedModules
    });

    // Badge awarding logic
    const newlyGranted = [];

    // First Steps: if user had zero completed modules before this update
    if ((completedModules.length === 0) && !(updated.badges || []).includes('First Steps')) {
      console.log('🎖️ Awarding First Steps badge');
      await User.findByIdAndUpdate(req.session.user._id, { $addToSet: { badges: 'First Steps' } });
      newlyGranted.push('First Steps');
    }

    // Quiz Whiz: perfect score on the quiz
    if (totalQuestions > 0 && score === totalQuestions && !(updated.badges || []).includes('Quiz Whiz')) {
      console.log('🎖️ Awarding Quiz Whiz badge');
      await User.findByIdAndUpdate(req.session.user._id, { $addToSet: { badges: 'Quiz Whiz' } });
      newlyGranted.push('Quiz Whiz');
    }

    // Course Conqueror: completed all modules in a single subject (5 modules)
    const subjectMatch = moduleId.match(/^([a-z]+)\d{3}$/i);
    if (subjectMatch) {
      const subject = subjectMatch[1].toLowerCase();
      const subjectCount = (updated.completedModules || []).filter(m => String(m || '').toLowerCase().startsWith(subject)).length;
      if (subjectCount >= 5 && !(updated.badges || []).includes('Course Conqueror')) {
        console.log('🎖️ Awarding Course Conqueror badge');
        await User.findByIdAndUpdate(req.session.user._id, { $addToSet: { badges: 'Course Conqueror' } });
        newlyGranted.push('Course Conqueror');
      }
    }

    // Subject Matter Expert: completed ALL modules (totalModules)
    const totalModules = 30;
    if (((updated.completedModules || []).length >= totalModules) && !(updated.badges || []).includes('Subject Matter Expert')) {
      console.log('🎖️ Awarding Subject Matter Expert badge');
      await User.findByIdAndUpdate(req.session.user._id, { $addToSet: { badges: 'Subject Matter Expert' } });
      newlyGranted.push('Subject Matter Expert');
    }

    // Award badge points if any badges were granted
    let badgePoints = 0;
    if (newlyGranted.length > 0) {
      badgePoints = 200 * newlyGranted.length;
      console.log('💰 Awarding badge points:', { newlyGranted, badgePoints });
      await User.findByIdAndUpdate(req.session.user._id, {
        $addToSet: { badges: { $each: newlyGranted } },
        $inc: { points: badgePoints },
        $push: {
          pointsHistory: { $each: newlyGranted.map(b => ({ amount: 200, reason: `badge:${b}`, date: new Date() })) },
          badgeHistory: { $each: newlyGranted.map(b => ({ name: b, date: new Date() })) },
        }
      });
    }

    // Store quiz history if quiz data is provided
    if (totalQuestions > 0) {
      console.log('📝 Storing quiz history');
      await User.findByIdAndUpdate(req.session.user._id, {
        $push: { quizHistory: { moduleId, score, total: totalQuestions, date: new Date() } }
      });
    }

    const finalUser = await User.findById(req.session.user._id).select('points completedModules badges badgeHistory quizHistory');

    console.log('🎉 MODULE COMPLETION SUCCESSFUL!');
    console.log('📊 Final result:', {
      points: finalUser.points,
      completedModules: finalUser.completedModules,
      newlyGranted,
      awarded: moduleAward,
      badgePoints
    });
    console.log('🚨 ========== COMPLETE MODULE DEBUG END ==========');

    res.json({
      points: finalUser.points || 0,
      completedModules: finalUser.completedModules || [],
      newlyGranted,
      badgeHistory: finalUser.badgeHistory || [],
      quizHistory: finalUser.quizHistory || [],
      awarded: moduleAward,
      badgePoints: badgePoints
    });

  } catch (err) {
    console.error('❌ Error in /api/complete-module:', err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
});

// ========== Start Server ==========
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`✅ Server running at http://localhost:${port}`));