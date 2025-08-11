const connectToMySQL = require('../utils/db');

class FacultyController {
    // Create a new faculty
    static async createFaculty(req, res) {
        try {
            const connection = connectToMySQL();
            const { FacultyName } = req.body;

            if (!FacultyName) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຊື່ຄະນະກ່ອນ !",
                });
            }

            const insertQuery = 'INSERT INTO Faculty (FacultyName) VALUES (?)';
            connection.query(insertQuery, [FacultyName], (error, results) => {
                if (error) {
                    return res.json({
                        message: "Database error",
                        error: error,
                    });
                }

                connection.end();
                return res.json({
                    status: "ok",
                    message: "ເພີ່ມຄະນະສຳເລັດ",
                    data: results,
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Delete a faculty by ID
    static async deleteFaculty(req, res) {
        try {
            const connection = connectToMySQL();
            const { FacultyID } = req.params;

            if (!FacultyID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນ FacultyID ກ່ອນ !",
                });
            }

            const deleteQuery = 'DELETE FROM Faculty WHERE FacultyID = ?';
            connection.query(deleteQuery, [FacultyID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error", error });
                }

                if (results.affectedRows === 0) {
                    return res.json({ message: "ບໍ່ພົບ FacultyID ໃນຖານຂໍ້ມູນ!" });
                }

                connection.end();
                return res.json({
                    status: "ok",
                    message: "ລົບຄະນະສຳເລັດ",
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Get all faculties
    static async getAllFaculties(req, res) {
        try {
            const connection = connectToMySQL();
            const getQuery = 'SELECT * FROM Faculty';

            connection.query(getQuery, (error, results) => {
                if (error) {
                    return res.json({ message: "Database error", error });
                }

                connection.end();
                return res.json({
                    status: "ok",
                    message: "ຂໍ້ມູນຄະນະທັງໝົດ",
                    data: results,
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    // Update a faculty by ID
    static async updateFaculty(req, res) {
        try {
            const connection = connectToMySQL();
            const { FacultyID } = req.params;
            const { FacultyName } = req.body;

            if (!FacultyID || !FacultyName) {
                return res.json({
                    message: "ກະລຸນາປ້ອນ FacultyID ແລະ ຊື່ຄະນະ !",
                });
            }

            const updateQuery = 'UPDATE Faculty SET FacultyName = ? WHERE FacultyID = ?';
            connection.query(updateQuery, [FacultyName, FacultyID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error", error });
                }

                if (results.affectedRows === 0) {
                    return res.json({ message: "FacultyID not found!" });
                }

                connection.end();
                return res.json({
                    status: "ok",
                    message: "ອັບເດດຄະນະສຳເລັດ",
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }
}

module.exports = FacultyController;
