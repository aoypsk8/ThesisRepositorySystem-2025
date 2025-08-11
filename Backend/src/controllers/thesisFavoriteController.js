const connectToMySQL = require('../utils/db');

class ThesisFavoriteController {
    static async addToFavorite(req, res) {
        const connection = connectToMySQL();
        try {
            const { userId, thesisId } = req.body;

            if (!userId || !thesisId) {
                return res.status(400).json({ message: "userId and thesisId are required" });
            }

            const checkQuery = `
                SELECT * FROM ThesisFavorite
                WHERE user_id = ? AND thesis_id = ?
            `;

            connection.query(checkQuery, [userId, thesisId], (checkError, results) => {
                if (checkError) {
                    connection.end();
                    return res.status(500).json({ message: "Database check error", error: checkError });
                }

                if (results.length > 0) {
                    connection.end();
                    return res.status(200).json({ status: "ok", message: "Already in favorites" });
                } else {
                    const insertQuery = `
                        INSERT INTO ThesisFavorite (user_id, thesis_id)
                        VALUES (?, ?)
                    `;

                    connection.query(insertQuery, [userId, thesisId], (insertError, insertResults) => {
                        connection.end();
                        if (insertError) {
                            return res.status(500).json({ message: "Database insert error", error: insertError });
                        }
                        return res.status(200).json({ status: "ok", message: "Added to favorites", data: insertResults });
                    });
                }
            });

        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }

    static async getFavoritesByUser(req, res) {
        const connection = connectToMySQL();
        try {
            const { userId } = req.params;

            if (!userId) {
                return res.status(400).json({ message: "userId is required" });
            }

            const query = `
                SELECT 
                    f.*, 
                    t.*, 
                    d.DepName,
                    m.MajName,
                    a.ADFirstName, a.ADLastName, a.ADPhone,
                    fac.FacultyName
                FROM ThesisFavorite f
                JOIN Thesis t ON f.thesis_id = t.THID
                JOIN Department d ON t.DepID = d.DepID
                JOIN Major m ON t.MajID = m.MajID
                JOIN Advisor a ON t.ADID = a.ADID
                JOIN Faculty fac ON d.FacultyID = fac.FacultyID
                WHERE f.user_id = ?
                ORDER BY f.favorited_at DESC
            `;

            connection.query(query, [userId], (error, results) => {
                connection.end();
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                return res.status(200).json({ status: "ok", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }
    static async removeFromFavorite(req, res) {
        const connection = connectToMySQL();
        try {
            const { userId, thesisId } = req.body;

            if (!userId || !thesisId) {
                return res.status(400).json({ message: "userId and thesisId are required" });
            }

            const deleteQuery = `
                DELETE FROM ThesisFavorite
                WHERE user_id = ? AND thesis_id = ?
            `;

            connection.query(deleteQuery, [userId, thesisId], (deleteError, results) => {
                connection.end();
                if (deleteError) {
                    return res.status(500).json({ message: "Database delete error", error: deleteError });
                }

                return res.status(200).json({ status: "ok", message: "Removed from favorites", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }

    static async getAllThesisFavorite(req, res) {
        const connection = connectToMySQL();
        const { userId } = req.params;
    
        try {
            const query = `
                SELECT 
                    f.*, 
                    t.*, 
                    d.DepName,
                    m.MajName,
                    a.ADFirstName, a.ADLastName, a.ADPhone,
                    fac.FacultyName
                FROM ThesisFavorite f
                JOIN Thesis t ON f.thesis_id = t.THID
                JOIN Department d ON t.DepID = d.DepID
                JOIN Major m ON t.MajID = m.MajID
                JOIN Advisor a ON t.ADID = a.ADID
                JOIN Faculty fac ON d.FacultyID = fac.FacultyID
                WHERE f.user_id = ?
                ORDER BY f.favorited_at DESC
            `;
    
            connection.query(query, [userId], async (error, thesisResults) => {
                if (error) {
                    connection.end();
                    return res.status(500).json({ message: "Database error", error });
                }
    
                // Optional: attach comments
                const thesisWithComments = await Promise.all(
                    thesisResults.map(async (thesis) => {
                        const comments = await ThesisFavoriteController.getCommentsByThesisId(thesis.THID);
                        return { ...thesis, comments };
                    })
                );
    
                connection.end();
                return res.status(200).json({
                    status: "ok",
                    message: "Favorite thesis records retrieved",
                    data: thesisWithComments
                });
            });
        } catch (error) {
            console.error('Error:', error);
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }
    
    static async getCommentsByThesisId(thesisId) {
        return new Promise((resolve, reject) => {
            const connection = connectToMySQL();

            const query = `
                SELECT 
                    c.id,
                    c.comment,
                    c.commented_at,
                    u.UID AS userId,
                    u.UFirstName,
                    u.ULastName,
                    u.ProfileImage
                FROM ThesisComment c
                JOIN Users u ON c.user_id = u.UID
                WHERE c.thesis_id = ?
                ORDER BY c.commented_at DESC
            `;

            connection.query(query, [thesisId], (err, results) => {
                connection.end();
                if (err) {
                    return reject(err);
                }
                resolve(results);
            });
        });
    }

}

module.exports = ThesisFavoriteController;