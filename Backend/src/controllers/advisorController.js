const connectToMySQL = require('../utils/db');

class AdvisorController {
    // Create a new advisor
    static async createAdvisor(req, res) {
        try {
            const connection = connectToMySQL();
            const { ADFirstName, ADLastName, ADPhone, DepID } = req.body;
            if (!ADFirstName || !ADLastName || !ADPhone || !DepID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const insertQuery = 'INSERT INTO Advisor (ADFirstName, ADLastName, ADPhone, DepID) VALUES (?, ?, ?, ?)';
            connection.query(insertQuery, [ADFirstName, ADLastName, ADPhone, DepID], (error, results) => {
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

    // Delete an advisor by ID
    static async deleteAdvisor(req, res) {
        try {
            const connection = connectToMySQL();
            const { ADID } = req.params;
            if (!ADID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const deleteQuery = 'DELETE FROM Advisor WHERE ADID = ?';
            connection.query(deleteQuery, [ADID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error",error });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Advisor ID not found!" });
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

    // Get all advisors
    static async getAllAdvisors(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllQuery = 'SELECT * FROM Advisor JOIN Department ON Department.DepID = Advisor.DepID';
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

    // Update an advisor by ID
    static async updateAdvisor(req, res) {
        try {
            const connection = connectToMySQL();
            const { ADID } = req.params;
            const { ADFirstName, ADLastName, ADPhone, DepID } = req.body;
            console.log(req.body);
            console.log(ADID);
            

            if (!ADFirstName || !ADLastName || !ADPhone || !DepID ) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }

            const updateQuery = 'UPDATE Advisor SET ADFirstName = ?, ADLastName = ?, ADPhone = ?, DepID = ? WHERE ADID = ?';
            connection.query(updateQuery, [ADFirstName, ADLastName, ADPhone, DepID, ADID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Advisor ID not found!" });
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

module.exports = AdvisorController;
