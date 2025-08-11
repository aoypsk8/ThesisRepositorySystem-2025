const connectToMySQL = require('../utils/db');

class DepartmentController {

    static async getRelatedMajorsAndAdvisors(req, res) {
        try {
            const connection = connectToMySQL();
            const { DepID } = req.params;
            if (!DepID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !"
                });
            }
            // Query to get majors
            const majorsQuery = `SELECT MajID,MajName FROM Major  WHERE Major.DepID = ?`;
            // Query to get advisors
            const advisorsQuery = `SELECT ADID, ADFirstName FROM Advisor  WHERE Advisor.DepID = ?`;
            // Execute both queries in parallel
            const [majorsResults, advisorsResults] = await Promise.all([
                new Promise((resolve, reject) => {
                    connection.query(majorsQuery, [DepID], (err, results) => {
                        if (err) return reject(err);
                        resolve(results);
                    });
                }),
                new Promise((resolve, reject) => {
                    connection.query(advisorsQuery, [DepID], (err, results) => {
                        if (err) return reject(err);
                        resolve(results);
                    });
                })
            ]);
            connection.end();
            // Format the response
            return res.json({
                status: "ok",
                message: "ຂໍ້ມູນທັງຫມົດ",
                data: {
                    majors: majorsResults,
                    advisors: advisorsResults
                }
            });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    // Create a new department
    static async createDepartment(req, res) {
        try {
            const connection = connectToMySQL();
            const { DepName,FacultyID } = req.body;
            if (!DepName||!FacultyID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const insertQuery = 'INSERT INTO Department (DepName,FacultyID) VALUES (?,?)';
            connection.query(insertQuery, [DepName,FacultyID], (error, results) => {
                if (error) {
                    return res.json({
                        message: "Database error",
                        error: error
                    });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ສຳເລັດ",
                    data: results,
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Delete a department by ID
    static async deleteDepartment(req, res) {
        try {
            const connection = connectToMySQL();
            const { DepID } = req.params;
            if (!DepID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const deleteQuery = 'DELETE FROM Department WHERE DepID = ?';
            connection.query(deleteQuery, [DepID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error",error });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Department ID not found!" });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ລົບຂໍ້ມູນສຳເລັດ",
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Get all departments
    static async getAllDepartments(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllQuery = 'SELECT * FROM Department';
            connection.query(getAllQuery, (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ຂໍໍ້ມູນທັງຫມົດ",
                    data: results,
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Update a department by ID
    static async updateDepartment(req, res) {
        try {
            const connection = connectToMySQL();
            const { DepID } = req.params;
            const { DepName,FacultyID } = req.body;

            if (!DepName || !DepID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }

            const updateQuery = 'UPDATE Department SET DepName = ?, FacultyID=? WHERE DepID = ?';
            connection.query(updateQuery, [DepName,FacultyID, DepID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Department ID not found!" });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ອັບເດດສຳເລັດ",
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }
}

module.exports = DepartmentController;
