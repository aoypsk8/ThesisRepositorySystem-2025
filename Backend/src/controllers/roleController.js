const connectToMySQL = require('../utils/db');

class RoleController {
    static async createRole(req, res) {
        try {
            const connection = connectToMySQL();
            const { RoleName } = req.body;
            if (!RoleName) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const insertUnit = `INSERT INTO Role (RoleName) VALUES (?)`;
            connection.query(insertUnit, [RoleName], async (error, results) => {
                if (error) {
                    return res.json({
                        message: "Database error",
                        error: error
                    });
                }
                const data = results[0];
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ສຳເລັດ",
                    data: data,
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    static async deleteRole(req, res) {
        try {
            const connection = connectToMySQL();
            const { RLID } = req.params;
            if (!RLID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const deleteQuery = 'DELETE FROM Role WHERE RLID = ?';
            connection.query(deleteQuery, [RLID], (error, results) => {
                console.log(results);
                
                if (error) {
                    return res.json({ message: "Database error" ,error});
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Role ID not found!" });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ລົບຂໍ້ມມູນສຳເລັດ",
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }

    static async getAllRole(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllUnitsQuery = 'SELECT * FROM Role';
            connection.query(getAllUnitsQuery, (error, results) => {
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

    static async getAllRoleStudent(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllUnitsQuery = 'SELECT * FROM Role WHERE RoleName = "Student"';
            connection.query(getAllUnitsQuery, (error, results) => {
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

    static async updateRole(req, res) {
        try {
            const connection = connectToMySQL();
            const { RLID } = req.params;
            const { RoleName } = req.body;

            if (!RoleName || !RLID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }

            const updateQuery = 'UPDATE Role SET RoleName = ? WHERE RLID = ?';
            connection.query(updateQuery, [RoleName, RLID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Role ID not found!" });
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

module.exports = RoleController;
