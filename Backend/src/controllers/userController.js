const bcrypt = require('bcrypt');
const saltRounds = 10;
const cloudinary = require('../utils/couldinary');
const connectToMySQL = require('../utils/db');
const MiddleWare = require('../middleware/authMiddleware');

class UserController {
    // Create a new user
    static async createUser(req, res) {
        try {
            const connection = connectToMySQL();
            const { Username, Password, UFirstName, ULastName, RLID, UPhone, UEmail } = req.body;
            console.log(req.body);

            const ProfileImage = req.file ? req.file.path : null;

            if (!Username || !Password || !UFirstName || !ULastName || !RLID || !UPhone || !UEmail) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const hash = await bcrypt.hash(Password, saltRounds);
            const insertQuery = 'INSERT INTO Users (Username, Password, UFirstName, ULastName, RLID, UPhone, UEmail,ProfileImage) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';

            var imageUrl;
            if (ProfileImage) {
                await cloudinary.uploader.upload(ProfileImage);
                const result = await cloudinary.uploader.upload(ProfileImage);
                imageUrl = result.secure_url;
            }
            connection.query(insertQuery, [Username, hash, UFirstName, ULastName, RLID, UPhone, UEmail, imageUrl], (error, results) => {
                if (error) {
                    if (error.code === "ER_DUP_ENTRY") {
                        console.log(error);

                        return res.json({ message: "ມີຊື່ຜູ້ໃຊ້ນີ້ແລ້ວ", error });
                    } else {
                        console.log(error);
                        return res.json({ message: "Database error", error });
                    }
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ລົງທະບຽນສຳເລັດ",
                    data: results,
                });
            });
        } catch (error) {
            console.log(error);
            return res.json({ message: error.message });
        }
    }

    // Delete a user by ID
    static async deleteUser(req, res) {
        try {
            const connection = connectToMySQL();
            const { UID } = req.params;
            if (!UID) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            const deleteQuery = 'DELETE FROM Users WHERE UID = ?';
            connection.query(deleteQuery, [UID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error", error });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "User ID not found!" });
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

    // Get all users
    static async getAllUsers(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllQuery = 'SELECT * FROM Users';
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
    // Update a user by ID - FIXED VERSION (without Roles table dependency)
    static async updateUser(req, res) {
        try {
            const connection = connectToMySQL();
            const { UID } = req.params;
            const { Username, Password, UFirstName, ULastName, RLID, UPhone, UEmail } = req.body;
            const ProfileImage = req.file ? req.file.path : null;

            console.log('Update request for user:', UID);
            console.log('Request body:', req.body);
            console.log('Uploaded file:', req.file);

            // Updated validation - Password is optional for profile updates
            if (!Username || !UFirstName || !ULastName || !UPhone || !UEmail || !UID) {
                return res.status(400).json({
                    status: "error",
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }

            var hash = "";
            let updateQuery = "";
            let queryParams = [];

            // Handle password update only if provided
            if (Password != null && Password !== undefined && Password !== "") {
                hash = await bcrypt.hash(Password, saltRounds);
                updateQuery = 'UPDATE Users SET Username = ?, Password = ?, UFirstName = ?, ULastName = ?, RLID = ?, UPhone = ?, UEmail = ?';
                queryParams = [Username, hash, UFirstName, ULastName, RLID || 2, UPhone, UEmail];
            } else {
                // Profile update without password change
                updateQuery = 'UPDATE Users SET Username = ?, UFirstName = ?, ULastName = ?, RLID = ?, UPhone = ?, UEmail = ?';
                queryParams = [Username, UFirstName, ULastName, RLID || 2, UPhone, UEmail];
            }

            // Handle profile image upload
            if (ProfileImage) {
                try {
                    console.log('Uploading image to Cloudinary...');
                    const result = await cloudinary.uploader.upload(ProfileImage);
                    const imageUrl = result.secure_url;
                    console.log('Cloudinary URL:', imageUrl);

                    updateQuery += ', ProfileImage = ?';
                    queryParams.push(imageUrl);
                } catch (cloudinaryError) {
                    console.error('Cloudinary upload error:', cloudinaryError);
                    connection.end();
                    return res.status(500).json({
                        status: "error",
                        message: "Failed to upload image"
                    });
                }
            }

            // Fix the WHERE clause (missing space)
            updateQuery += ' WHERE UID = ?';
            queryParams.push(UID);

            console.log('Final query:', updateQuery);
            console.log('Query params:', queryParams);

            // Execute the query
            connection.query(updateQuery, queryParams, async (error, results) => {
                if (error) {
                    console.error('Database error:', error);
                    connection.end();

                    if (error.code === "ER_DUP_ENTRY") {
                        return res.status(400).json({
                            status: "error",
                            message: "ມີຊື່ຜູ້ໃຊ້ນີ້ແລ້ວ"
                        });
                    } else {
                        return res.status(500).json({
                            status: "error",
                            message: "Database error"
                        });
                    }
                }

                if (results.affectedRows === 0) {
                    connection.end();
                    return res.status(404).json({
                        status: "error",
                        message: "User ID not found!"
                    });
                }

                // Get updated user data to return to client (WITHOUT roles table)
                const selectQuery = `
                SELECT UID, RLID, Username, UFirstName, ULastName, UPhone, UEmail, ProfileImage
                FROM Users 
                WHERE UID = ?
            `;

                connection.query(selectQuery, [UID], (selectError, selectResults) => {
                    connection.end();

                    if (selectError) {
                        console.error('Select error:', selectError);
                        // Still return success since the update worked
                        return res.json({
                            status: "ok",
                            message: "ອັບເດດສຳເລັດ",
                        });
                    }

                    // Add default RoleName if you need it for compatibility
                    if (selectResults[0]) {
                        selectResults[0].RoleName = selectResults[0].RLID === 1 ? 'Admin' : 'User';
                    }

                    console.log('Profile updated successfully for user:', UID);

                    return res.json({
                        status: "ok",
                        message: "ອັບເດດສຳເລັດ",
                        data: selectResults[0] // Return updated user data
                    });
                });
            });

        } catch (error) {
            console.error('Update user error:', error);
            return res.status(500).json({
                status: "error",
                message: error.message
            });
        }
    }
    // Login a user
    static async loginUser(req, res) {
        try {
            const connection = connectToMySQL();
            const { Username, Password } = req.body;
            if (!Username || !Password) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }

            const query = 'SELECT * FROM Users JOIN Role ON Role.RLID = Users.RLID WHERE Username = ? OR UPhone = ?';
            connection.query(query, [Username, Username], async (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                if (results.length === 0) {
                    return res.json({ message: "ບໍ່ພົບຊື່ຜູ້ໃຊ້ນີ້!" });
                }

                const user = results[0];
                const match = await bcrypt.compare(Password, user.Password);
                if (!match) {
                    return res.json({ message: "ລະຫັດຜ່ານບໍ່ຖືກ!" });
                }

                const payload = { UID: user.UID, RoleName: user.RoleName };
                const accessToken = await MiddleWare.GenerateToken(payload);
                insertLoginRecord(user.UID);
                connection.end();
                return res.json({
                    status: "ok",
                    message: "Login successful",
                    data: user,
                    token: accessToken
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }



    static async getAllByRoleID(req, res) {
        try {
            const connection = connectToMySQL();
            const { RLID } = req.params;
            const getAllQuery = `SELECT * FROM Users WHERE RLID = ${RLID}`;
            connection.query(getAllQuery, (error, results) => {
                if (error) {
                    return res.json({ message: "Database error", error });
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

    // Get user login count by day
    static async getLoginCountByDay(req, res) {
        try {
            const connection = connectToMySQL();
            let { date } = req.query;
            if (!date) {
                date = new Date().toISOString().split('T')[0]; // Format: 'YYYY-MM-DD'
            }
            const query = `
            SELECT DATE(LoginTime) AS Date, COUNT(*) AS LoginCount
            FROM UserLogins
            WHERE DATE(LoginTime) = ?
            GROUP BY DATE(LoginTime)
                `;
            const [rows] = await new Promise((resolve, reject) => {
                connection.query(query, [date], (error, results) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(results);
                    }
                });
            });
            connection.end();
            res.json({
                status: "ok",
                message: "User login counts by day",
                data: rows
            });
        } catch (error) {
            res.status(500).json({ message: error.message });
        }
    }
    // Get user login count by month for the last 12 months
    static async getLoginCountByLast12Months(req, res) {
        try {
            const connection = connectToMySQL();

            // Get the current date
            const currentDate = new Date();

            // Get the start date (12 months ago)
            const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 11, 1);
            const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

            // Format dates for SQL query
            const formattedStartDate = startDate.toISOString().split('T')[0];
            const formattedEndDate = endDate.toISOString().split('T')[0];

            // SQL query to get login counts per month
            const query = `
                SELECT 
                    DATE_FORMAT(LoginTime, '%Y-%m') AS Month, 
                    COUNT(*) AS LoginCount
                FROM UserLogins
                WHERE LoginTime BETWEEN ? AND ?
                GROUP BY DATE_FORMAT(LoginTime, '%Y-%m')
                ORDER BY DATE_FORMAT(LoginTime, '%Y-%m') DESC
            `;

            // Execute the query
            connection.query(query, [formattedStartDate, formattedEndDate], (error, results) => {
                if (error) {
                    return res.status(500).json({ message: error.message });
                }

                // Log the raw results to inspect the structure
                console.log('Raw Query Result:', results);

                // Check if results is an array
                if (!Array.isArray(results)) {
                    return res.status(500).json({ message: "Unexpected result format from database" });
                }

                // Transform the results if it's an array
                const resultData = results.map(row => ({
                    Month: row.Month,
                    LoginCount: row.LoginCount
                }));

                res.json({
                    status: "ok",
                    message: "User login counts for the last 12 months",
                    data: resultData
                });

                // Close the connection
                connection.end();
            });
        } catch (error) {
            console.error('Error:', error); // Log error details
            res.status(500).json({ message: error.message });
        }
    }


    static async forgetPassword(req, res) {
        try {
            const connection = connectToMySQL();
            const { Password, Username } = req.body;
            // Validate input
            if (!Password || !Username) {
                return res.json({
                    message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !",
                });
            }
            let findUserQuery = `SELECT * FROM Users JOIN Role ON Role.RLID = Users.RLID WHERE Username = ?`; //
            let findUserParams = [Username];
            connection.query(findUserQuery, findUserParams, async (error, results) => {
                if (error) {
                    connection.end();
                    return res.json({ message: "Database error", error });
                }

                if (results.length === 0) {
                    connection.end();
                    return res.json({ message: "User not found!" });
                }
                if (results[0].RoleName === "Admin" || results[0].RoleName === "Teacher") {
                    connection.end();
                    return res.json({ message: "User ຕ້ອງເປັນນັກສືກສາເທົ່ານັ້ນ!" });
                }
                console.log(results);


                const UID = results[0].UID;

                // Hash the new password
                let hash = await bcrypt.hash(Password, saltRounds);

                // Update the password
                let updateQuery = `UPDATE Users SET Password = ? WHERE UID = ?`;
                let updateParams = [hash, UID];

                connection.query(updateQuery, updateParams, (error, results) => {
                    connection.end();
                    if (error) {
                        return res.json({ message: "Database error", error });
                    }

                    if (results.affectedRows === 0) {
                        return res.json({ message: "Password update failed!" });
                    }

                    return res.json({
                        status: "ok",
                        message: "ປ່ຽນລະຫັດສຳເລັດ",
                    });
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }





}
const insertLoginRecord = async (userId) => {
    const connection = connectToMySQL();
    try {
        const query = 'INSERT INTO UserLogins (UID) VALUES (?)';
        await new Promise((resolve, reject) => {
            connection.query(query, [userId], (error, results) => {
                if (error) {
                    return reject(error);
                }
                resolve(results);
            });
        });
    } catch (error) {
        console.error('Error inserting login record:', error);
    } finally {
        connection.end();
    }
};


module.exports = UserController;
