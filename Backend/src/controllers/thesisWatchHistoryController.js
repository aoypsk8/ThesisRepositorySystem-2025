const connectToMySQL = require('../utils/db');

class ThesisWatchHistoryController {
    static async addWatchHistory(req, res) {
        const connection = connectToMySQL();
        try {
            const { userId, thesisId } = req.body;

            if (!userId || !thesisId) {
                return res.status(400).json({ message: "userId and thesisId are required" });
            }

            // Check if the history already exists
            const checkQuery = `
                SELECT * FROM ThesisWatchHistory 
                WHERE user_id = ? AND thesis_id = ?
            `;

            connection.query(checkQuery, [userId, thesisId], (checkError, results) => {
                if (checkError) {
                    connection.end();
                    return res.status(500).json({ message: "Database check error", error: checkError });
                }

                if (results.length > 0) {
                    // Update watched_at if record exists
                    const updateQuery = `
                        UPDATE ThesisWatchHistory 
                        SET watched_at = CURRENT_TIMESTAMP 
                        WHERE user_id = ? AND thesis_id = ?
                    `;
                    connection.query(updateQuery, [userId, thesisId], (updateError, updateResults) => {
                        connection.end();
                        if (updateError) {
                            return res.status(500).json({ message: "Database update error", error: updateError });
                        }
                        return res.status(200).json({ status: "ok", message: "Watch history updated", data: updateResults });
                    });
                } else {
                    // Insert new history
                    const insertQuery = `
                        INSERT INTO ThesisWatchHistory (user_id, thesis_id)
                        VALUES (?, ?)
                    `;

                    connection.query(insertQuery, [userId, thesisId], (insertError, insertResults) => {
                        connection.end();
                        if (insertError) {
                            console.error('Database insert error:', insertError);
                            return res.status(500).json({ message: "Database insert error", error: insertError });
                        }
                        return res.status(200).json({ status: "ok", message: "Watch history saved", data: insertResults });
                    });
                }
            });

        } catch (error) {
            connection.end();
            console.error('Error:', error);
            return res.status(500).json({ message: error.message });
        }
    }

    static async getWatchHistoryByUser(req, res) {
        const connection = connectToMySQL();
        try {
            const { userId } = req.params;
            if (!userId ) {
                return res.status(400).json({ message: "userId is required" });
            }
            const query = `
                SELECT 
                    h.*, 
                    t.*, 
                    d.DepName,
                    f.FacultyName,
                    m.MajName,
                    a.ADFirstName, a.ADLastName, a.ADPhone
                FROM ThesisWatchHistory h
                JOIN Thesis t ON h.thesis_id = t.THID
                JOIN Department d ON t.DepID = d.DepID
                JOIN Faculty f ON d.FacultyID = f.FacultyID
                JOIN Major m ON t.MajID = m.MajID
                JOIN Advisor a ON t.ADID = a.ADID
                WHERE h.user_id = ?
                ORDER BY h.watched_at DESC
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


    static async getWatchHistoryByUser2(req, res) {
        const connection = connectToMySQL();
        try {
            const { userId } = req.params;
            if (!userId ) {
                return res.status(400).json({ message: "userId is required" });
            }
    
            const query = `
                SELECT 
                    h.*, 
                    t.*, 
                    d.DepName,
                    f.FacultyName,
                    m.MajName,
                    a.ADFirstName, a.ADLastName, a.ADPhone
                FROM ThesisWatchHistory h
                JOIN Thesis t ON h.thesis_id = t.THID
                JOIN Department d ON t.DepID = d.DepID
                JOIN Faculty f ON d.FacultyID = f.FacultyID
                JOIN Major m ON t.MajID = m.MajID
                JOIN Advisor a ON t.ADID = a.ADID
                WHERE h.user_id = ?
                ORDER BY h.watched_at DESC
            `;
    
            connection.query(query, [userId], async (error, results) => {
                connection.end();
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
    
                // OPTIONAL: Add comments (same as Favorites)
                const historyWithComments = await Promise.all(
                    results.map(async (thesis) => {
                        const comments = await ThesisWatchHistoryController.getCommentsByThesisId(thesis.THID);
                        return { ...thesis, comments };
                    })
                );
    
                return res.status(200).json({
                    status: "ok",
                    message: "Watch history records retrieved",
                    data: historyWithComments
                });
            });
        } catch (error) {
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

module.exports = ThesisWatchHistoryController;
