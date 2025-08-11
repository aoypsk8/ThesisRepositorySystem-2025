const connectToMySQL = require('../utils/db');

class MajorController {
    // Create a new major
    static async createMajor(req, res) {
        try {
            const connection = connectToMySQL();
            const { MajName, DepID } = req.body;
            if (!MajName || !DepID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const insertQuery = 'INSERT INTO Major (MajName, DepID) VALUES (?, ?)';
            connection.query(insertQuery, [MajName, DepID], (error, results) => {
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

    // Delete a major by ID
    static async deleteMajor(req, res) {
        try {
            const connection = connectToMySQL();
            const { MajID } = req.params;
            if (!MajID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const deleteQuery = 'DELETE FROM Major WHERE MajID = ?';
            connection.query(deleteQuery, [MajID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error",error });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Major ID not found!" });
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

    // Get all majors
    static async getAllMajors(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllQuery = 'SELECT * FROM Major JOIN Department ON Department.DepID = Major.DepID';
            connection.query(getAllQuery, (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ຂໍ້ມູນທັງຫມົດ",
                    data: results,
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Update a major by ID
    static async updateMajor(req, res) {
        try {
            const connection = connectToMySQL();
            const { MajID } = req.params;
            const { MajName, DepID } = req.body;

            if (!MajName || !DepID || !MajID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }

            const updateQuery = 'UPDATE Major SET MajName = ?, DepID = ? WHERE MajID = ?';
            connection.query(updateQuery, [MajName, DepID, MajID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Major ID not found!" });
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

module.exports = MajorController;
