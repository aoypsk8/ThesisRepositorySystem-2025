const express = require('express');
const router = express.Router();
const RoleController = require('../controllers/roleController');
const DepartmentController = require('../controllers/departmentController');
const MajorController = require('../controllers/majorController');
const FacultyController = require('../controllers/facultyController');
const AdvisorController = require('../controllers/advisorController');
const UserController = require('../controllers/userController');
const ThesisController = require('../controllers/thesisController');
const upload = require('../utils/multer');
const MiddleWare = require('../middleware/authMiddleware');
const ThesisWatchHistoryController = require('../controllers/thesisWatchHistoryController');
const ThesisFavoriteController = require('../controllers/thesisFavoriteController');


// //======================= RoleController =============================
router.get("/role/getAll", RoleController.getAllRole);
router.get("/role/getAllRoleStudent", RoleController.getAllRoleStudent);
router.delete("/role/delete/:RLID", MiddleWare.verifyAdmin, RoleController.deleteRole);
router.post("/role/Create", MiddleWare.verifyAdmin, RoleController.createRole);
router.put('/role/update/:RLID', MiddleWare.verifyAdmin, RoleController.updateRole);

// ======================= DepartmentController =========================
router.get("/department/getAll", DepartmentController.getAllDepartments);
router.delete("/department/delete/:DepID", DepartmentController.deleteDepartment);
router.post("/department/Create", DepartmentController.createDepartment);
router.put("/department/update/:DepID", DepartmentController.updateDepartment);
router.get('/department/:DepID/related', DepartmentController.getRelatedMajorsAndAdvisors);

// ======================= MajorController =========================
router.get("/major/getAll", MajorController.getAllMajors);
router.delete("/major/delete/:MajID", MajorController.deleteMajor);
router.post("/major/Create", MajorController.createMajor);
router.put("/major/update/:MajID", MajorController.updateMajor);

// ======================= FacultyController =========================
router.get("/faculty/getAll", FacultyController.getAllFaculties);
router.delete("/faculty/delete/:FacultyID", FacultyController.deleteFaculty);
router.post("/faculty/create", FacultyController.createFaculty);
router.put("/faculty/update/:FacultyID", FacultyController.updateFaculty);


// ======================= AdvisorController =========================
router.get("/advisor/getAll", AdvisorController.getAllAdvisors);
router.delete("/advisor/delete/:ADID", AdvisorController.deleteAdvisor);
router.post("/advisor/Create", AdvisorController.createAdvisor);
router.put("/advisor/update/:ADID", AdvisorController.updateAdvisor);

// ======================= UserController =========================
router.get("/users/getAll", UserController.getAllUsers);
router.delete("/users/delete/:UID", UserController.deleteUser);
router.post("/users/Create", upload.single('image'), UserController.createUser);
router.put("/users/update/:UID", upload.single('image'), UserController.updateUser);
// login
router.post("/users/Login", UserController.loginUser);
router.get("/users/getAllByRoleID/:RLID", UserController.getAllByRoleID);
router.put("/users/forgetPassword", UserController.forgetPassword);


// ======================= ThesisController =========================
router.get("/thesis/getAll", ThesisController.getAllThesis);
router.get("/thesis/getAllThesisByView", ThesisController.getAllThesisByView);
router.get("/thesis/getAllThesisTheMostView", ThesisController.getAllThesisTheMostView);
router.get("/thesis/delete/:THID", ThesisController.getThesisById);
router.post("/thesis/Create", upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'image', maxCount: 1 }
]), ThesisController.createThesis);
router.put("/thesis/update/:THID", upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'image', maxCount: 1 }
]), ThesisController.updateThesis);
router.delete("/thesis/delete/:THID", ThesisController.deleteThesis);

router.put("/thesis/updateView/:THID", ThesisController.updateThesisView);


router.get('/thesis/faculty', ThesisController.getThesisByFacultyAll);
router.get('/thesis/faculty/:FacultyID', ThesisController.getThesisByFaculty);
router.get('/thesis/department', ThesisController.getThesisByDepartmentAll);
router.get('/thesis/department/:DepID', ThesisController.getThesisByDepartment);
router.get('/thesis/major', ThesisController.getThesisByMajorAll);
router.get('/thesis/major/:MajID', ThesisController.getThesisByMajor);


// ======================= LogsController =========================
router.get("/users/getLogsByDay", UserController.getLoginCountByDay);
router.get("/users/getLoginCountByLast12Months", UserController.getLoginCountByLast12Months);


// ======================= ThesisWatchHistory =========================
router.post("/thesis/watch-history/add", ThesisWatchHistoryController.addWatchHistory);
router.get("/thesis/watch-history/user/:userId", ThesisWatchHistoryController.getWatchHistoryByUser);
router.get("/thesis/watch-history/user2/:userId", ThesisWatchHistoryController.getWatchHistoryByUser2);

// ======================= ThesisFavorite =========================
router.post("/thesis/favorite/add", ThesisFavoriteController.addToFavorite);
router.get("/thesis/favorite/user/:userId", ThesisFavoriteController.getFavoritesByUser);
router.get("/thesis/favorite/user1/:userId", ThesisFavoriteController.getAllThesisFavorite);
router.delete('/thesis/favorite/remove', ThesisFavoriteController.removeFromFavorite);


// ======================= Comment =========================
router.post('/thesis/comment/add', ThesisController.addComment);

router.get("/thesis/comment1/:THID", ThesisController.getCommentsByThesisId1);

module.exports = router;