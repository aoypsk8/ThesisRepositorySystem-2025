const connectToMySQL = require('../utils/db');
const cloudinary = require('../utils/couldinary');
const sendFcmNotification = require('../utils/sendFcm');
const axios = require('axios');

const fs = require('fs');
const PDFCompressor = require('../utils/pdfCompressor');
const { log } = require('console');

class ThesisController {
    static async createThesis(req, res) {
        const connection = connectToMySQL();
        const tempFiles = []; // Track temp files for cleanup

        try {
            const { Title, Author, ADID, MajID, DepID, Year, CanDownload } = req.body;
            console.log(CanDownload);

            const pdfFile = req.files['file'] ? req.files['file'][0].path : null;
            const imageFile = req.files['image'] ? req.files['image'][0].path : null;

            // Add to temp files for cleanup
            if (pdfFile) tempFiles.push(pdfFile);
            if (imageFile) tempFiles.push(imageFile);

            // Validate required fields
            if (!Title || !Author || !ADID || !MajID || !DepID || !Year || !pdfFile || !imageFile) {
                PDFCompressor.cleanupTempFiles(tempFiles);
                return res.status(400).json({ message: "ກະລຸນາປ້ອນຂໍ້ມູນໃຫ້ຄົບ !" });
            }

            let pdfURL = null;
            let coverURL = null;
            let compressedPdfPath = null;

            // Compress and Upload PDF file to Cloudinary
            if (pdfFile) {
                try {
                    console.log('Starting PDF compression...');

                    // Compress PDF to under 10MB
                    compressedPdfPath = await PDFCompressor.compressPDF(pdfFile, 10 * 1024 * 1024);

                    // Add compressed file to temp files if it's different from original
                    if (compressedPdfPath !== pdfFile) {
                        tempFiles.push(compressedPdfPath);
                    }

                    // Check final size
                    const finalStats = fs.statSync(compressedPdfPath);
                    const finalSizeMB = finalStats.size / (1024 * 1024);

                    if (finalSizeMB > 10) {
                        PDFCompressor.cleanupTempFiles(tempFiles);
                        return res.status(200).json({
                            message: `ໄຟລ໌ PDF ໃຫຍ່ເກີນໄປ (${finalSizeMB.toFixed(2)}MB) ຫລັງຈາກບີບອັດແລ້ວ. ກະລຸນາລອງໄຟລ໌ທີ່ນ້ອຍກວ່າ.`
                        });
                    }

                    console.log(`Uploading compressed PDF (${finalSizeMB.toFixed(2)}MB) to Cloudinary...`);

                    const pdfResult = await cloudinary.uploader.upload(compressedPdfPath, {
                        resource_type: 'raw',
                        timeout: 120000, // 2 minutes timeout
                        chunk_size: 6000000 // 6MB chunks
                    });

                    pdfURL = pdfResult.secure_url;
                    console.log('PDF uploaded successfully to Cloudinary');

                } catch (uploadError) {
                    console.error('Cloudinary upload error (PDF):', uploadError);
                    PDFCompressor.cleanupTempFiles(tempFiles);

                    if (uploadError.message && uploadError.message.includes('File size too large')) {
                        return res.status(200).json({
                            message: "ໄຟລ໌ PDF ຍັງໃຫຍ່ເກີນໄປສຳລັບ Cloudinary ແມ້ນຫລັງຈາກບີບອັດ"
                        });
                    }

                    return res.status(500).json({
                        message: "ເກີດຂໍ້ຜິດພາດໃນການອັບໂຫລດ PDF",
                        error: uploadError.message
                    });
                }
            }

            // Upload Image file to Cloudinary
            if (imageFile) {
                try {
                    console.log('Uploading cover image to Cloudinary...');

                    const imageResult = await cloudinary.uploader.upload(imageFile, {
                        resource_type: 'image',
                        transformation: [
                            { width: 1000, height: 1400, crop: 'limit' },
                            { quality: 'auto:good' }
                        ]
                    });

                    coverURL = imageResult.secure_url;
                    console.log('Cover image uploaded successfully to Cloudinary');

                } catch (uploadError) {
                    console.error('Cloudinary upload error (Cover):', uploadError);
                    PDFCompressor.cleanupTempFiles(tempFiles);
                    return res.status(500).json({
                        message: "ເກີດຂໍ້ຜິດພາດໃນການອັບໂຫລດຮູບຫນ້າປົກ",
                        error: uploadError.message
                    });
                }
            }

            // Clean up temp files after successful uploads
            PDFCompressor.cleanupTempFiles(tempFiles);

            // Insert into DB
            const insertQuery = `
                INSERT INTO Thesis (Title, Author, ADID, MajID, DepID, Year, FileURL, CoverURL, CanDownload)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            const values = [Title, Author, ADID, MajID, DepID, Year, pdfURL, coverURL, CanDownload];

            connection.query(insertQuery, values, async (error, results) => {
                if (error) {
                    console.error('Database query error:', error);
                    return res.status(500).json({ message: "Database error", error });
                }
                connection.end();

                // Send FCM notification
                // try {
                //     await sendFcmNotification(
                //         "ບົດຈົບຊັ້ນໃໝ່!",
                //         `ມີບົດຈົບຊັ້ນໃໝ່ຊື່ວ່າ "${Title}" ຫາກະອັບໂຫລດ ເບີ່ງຕອນນີ້ເລີຍ!`
                //     );
                // } catch (notificationError) {
                //     console.error('FCM notification error:', notificationError);
                // }
                // ➤ Send notification to external service
                try {
                    const headers = {
                        "Content-Type": "application/json",
                      };
                    var data22 = await axios.post('http://172.28.12.159:4001/sendNotification', {
                        title: "ບົດຈົບຊັ້ນໃໝ່!",
                        body: `ມີບົດຈົບຊັ້ນໃໝ່ຊື່ວ່າ "${Title}" ຫາກະອັບໂຫລດ ເບີ່ງຕອນນີ້ເລີຍ!`
                    },
                    { headers }
                );
                    console.log(data22);
                    
                } catch (notifyErr) {
                    console.error('❌ Failed to notify:', notifyErr.message);
                }

                return res.status(201).json({
                    status: "ok",
                    message: "ສຳເລັດ",
                    data: {
                        id: results.insertId,
                        title: Title,
                        pdfURL,
                        coverURL
                    }
                });
            });

        } catch (error) {
            console.error('Error:', error);
            PDFCompressor.cleanupTempFiles(tempFiles);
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
    static async getCommentsByThesisId1(req, res) {
        const connection = connectToMySQL();
        try {
            const { THID } = req.params;
            if (!THID) {
                connection.end();
                return res.status(400).json({ message: "THID is required" });
            }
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
            connection.query(query, [THID], (error, results) => {
                connection.end();

                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }

                return res.status(200).json({
                    status: "ok",
                    message: "Comments retrieved",
                    data: results
                });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }

    // Main function to fetch all theses with comments attached
    static async getAllThesis(req, res) {
        const connection = connectToMySQL();
        try {
            const getAllQuery = `
                SELECT * FROM Thesis 
                JOIN Department ON Department.DepID = Thesis.DepID 
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID 
                JOIN Major ON Major.MajID = Thesis.MajID 
                ORDER BY Thesis.TimeStamp DESC
            `;

            connection.query(getAllQuery, async (error, thesisResults) => {
                if (error) {
                    connection.end();
                    return res.status(500).json({ message: "Database error", error });
                }

                // Fetch comments for each thesis and attach to the result
                const thesisWithComments = await Promise.all(
                    thesisResults.map(async (thesis) => {
                        const comments = await ThesisController.getCommentsByThesisId(thesis.THID);
                        return { ...thesis, comments };
                    })
                );

                connection.end();
                return res.status(200).json({
                    status: "ok",
                    message: "All thesis records with comments retrieved",
                    data: thesisWithComments
                });
            });
        } catch (error) {
            console.error('Error:', error);
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }


    static async addComment(req, res) {
        const connection = connectToMySQL();
        try {
            const { user_id, thesis_id, comment } = req.body;

            if (!user_id || !thesis_id || !comment) {
                return res.status(400).json({ message: "user_id, thesis_id, and comment are required" });
            }

            const insertQuery = `
                INSERT INTO ThesisComment (user_id, thesis_id, comment)
                VALUES (?, ?, ?)
            `;

            connection.query(insertQuery, [user_id, thesis_id, comment], (err, result) => {
                connection.end();
                if (err) {
                    console.error('Insert comment error:', err);
                    return res.status(500).json({ message: "Database insert error", error: err });
                }

                return res.status(200).json({
                    status: "ok",
                    message: "Comment added successfully",
                    data: result
                });
            });
        } catch (error) {
            connection.end();
            console.error('Error:', error);
            return res.status(500).json({ message: error.message });
        }
    }

    static async getAllThesisByView(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllQuery = `
                SELECT * FROM Thesis 
                JOIN Department ON Department.DepID = Thesis.DepID 
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID 
                JOIN Major ON Major.MajID = Thesis.MajID 
                ORDER BY Thesis.View DESC
            `;

            connection.query(getAllQuery, (error, results) => {
                if (error) {
                    return res.json({ message: "Database error", error });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "All thesis records retrieved",
                    data: results
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }
    static async getAllThesisTheMostView(req, res) {
        try {
            const connection = connectToMySQL();
            const getAllQuery = `
                SELECT * FROM Thesis 
                JOIN Department ON Department.DepID = Thesis.DepID 
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID 
                JOIN Major ON Major.MajID = Thesis.MajID 
                ORDER BY Thesis.View DESC LIMIT 3
            `;

            connection.query(getAllQuery, async (error, thesisResults) => {
                if (error) {
                    connection.end();
                    return res.status(500).json({ message: "Database error", error });
                }

                const thesisWithComments = await Promise.all(
                    thesisResults.map(async (thesis) => {
                        const comments = await ThesisController.getCommentsByThesisId(thesis.THID);
                        return { ...thesis, comments };
                    })
                );

                connection.end();
                return res.json({
                    status: "ok",
                    message: "All thesis records retrieved",
                    data: thesisWithComments
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }



    static async getThesisById(req, res) {
        try {
            const connection = connectToMySQL();
            const { THID } = req.params;
            const getQuery = `
                SELECT * FROM Thesis 
                JOIN Department ON Department.DepID = Thesis.DepID 
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID 
                JOIN Major ON Major.MajID = Thesis.MajID 
                WHERE Thesis.THID = ?
            `;

            connection.query(getQuery, async([THID]), async (error, results) => {
                if (error) {
                    return res.status(500).json({ message: "Database error" });
                }
                if (results.length === 0) {
                    return res.status(404).json({ message: "Thesis not found" });
                }

                const thesis = results[0];
                const comments = await ThesisController.getCommentsByThesisId(thesis.THID);
                thesis.comments = comments;

                connection.end();
                return res.status(200).json({
                    status: "ok",
                    message: "Thesis retrieved",
                    data: thesis
                });
            });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }


    static async updateThesis(req, res) {
        const connection = connectToMySQL();
        try {
            const { THID } = req.params;
            const { Title, Author, ADID, MajID, DepID, Year } = req.body;
            const pdfFile = req.files['file'] ? req.files['file'][0].path : null;
            const imageFile = req.files['image'] ? req.files['image'][0].path : null;

            if (!Title || !Author || !ADID || !MajID || !DepID || !Year || !THID) {
                return res.status(400).json({ message: "ກະລຸນາປ້ອນຂໍ້ມູນກ່ອນ !" });
            }

            let updateQuery = `UPDATE Thesis SET Title = ?, Author = ?, ADID = ?, MajID = ?, DepID = ?, Year = ?`;
            let queryParams = [Title, Author, ADID, MajID, DepID, Year];

            // Handle PDF file update
            if (pdfFile) {
                let fileUploadResult;
                try {
                    fileUploadResult = await cloudinary.uploader.upload(pdfFile, {
                        resource_type: 'raw'
                    });
                } catch (uploadError) {
                    console.error('Cloudinary upload error (PDF):', uploadError);
                    fs.unlinkSync(pdfFile); // Clean up the file
                    return res.status(500).json({ message: "Error uploading PDF to Cloudinary", error: uploadError });
                }
                const fileUrl = fileUploadResult.secure_url;
                updateQuery += ', FileURL = ?';
                queryParams.push(fileUrl);
                fs.unlinkSync(pdfFile);
            }

            // Handle Cover Image update
            if (imageFile) {
                let imageUploadResult;
                try {
                    imageUploadResult = await cloudinary.uploader.upload(imageFile, {
                        resource_type: 'image'  // Use 'image' for image files
                    });
                } catch (uploadError) {
                    console.error('Cloudinary upload error (Image):', uploadError);
                    fs.unlinkSync(imageFile); // Clean up the file
                    return res.status(500).json({ message: "Error uploading cover image to Cloudinary", error: uploadError });
                }
                const imageUrl = imageUploadResult.secure_url;
                updateQuery += ', CoverURL = ?';
                queryParams.push(imageUrl);
                fs.unlinkSync(imageFile);
            }

            updateQuery += ' WHERE THID = ?';
            queryParams.push(THID);

            connection.query(updateQuery, queryParams, (error, results) => {
                if (error) {
                    console.error('Database query error:', error);
                    return res.status(500).json({ message: "Database error", error });
                }
                if (results.affectedRows === 0) {
                    return res.status(404).json({ message: "Thesis not found" });
                }
                connection.end();
                return res.status(200).json({
                    status: "ok",
                    message: "ອັບເດດສຳເລັດ"
                });
            });
        } catch (error) {
            console.error('Error:', error);
            return res.status(500).json({ message: error.message });
        }
    }


    static async deleteThesis(req, res) {
        try {
            const connection = connectToMySQL();
            const { THID } = req.params;
            const deleteQuery = 'DELETE FROM Thesis WHERE THID = ?';
            connection.query(deleteQuery, [THID], (error, results) => {
                if (error) {
                    return res.json({ message: "Database error" });
                }
                if (results.affectedRows === 0) {
                    return res.json({ message: "Thesis not found" });
                }
                connection.end();
                return res.json({
                    status: "ok",
                    message: "ລົບຂໍ້ມູນສຳເລັດ"
                });
            });
        } catch (error) {
            return res.json({ message: error.message });
        }
    }


    static async updateThesisView(req, res) {
        const connection = connectToMySQL();
        try {
            const { THID } = req.params;
            let updateQuery = `UPDATE Thesis SET View = View + 1 WHERE THID = ?`;

            connection.query(updateQuery, [THID], (error, results) => {
                if (error) {
                    console.error('Database query error:', error);
                    return res.status(500).json({ message: "Database error", error });
                }
                if (results.affectedRows === 0) {
                    return res.status(404).json({ message: "Thesis not found" });
                }
                connection.end();
                return res.status(200).json({
                    status: "ok",
                    message: "ອັບເດດສຳເລັດ"
                });
            });
        } catch (error) {
            console.error('Error:', error);
            connection.end(); // Ensure connection is closed in case of an error
            return res.status(500).json({ message: error.message });
        }
    }

    static async getThesisByFaculty(req, res) {
        const connection = connectToMySQL();
        try {
            const { FacultyID } = req.params;
            const query = `
                SELECT * FROM Thesis
                JOIN Department ON Department.DepID = Thesis.DepID
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID
                JOIN Major ON Major.MajID = Thesis.MajID
                WHERE Faculty.FacultyID = ?
                ORDER BY Thesis.TimeStamp DESC
            `;
            connection.query(query, [FacultyID], (error, results) => {
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                connection.end();
                return res.json({ status: "ok", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }
    static async getThesisByDepartment(req, res) {
        const connection = connectToMySQL();
        try {
            const { DepID } = req.params;
            const query = `
                SELECT * FROM Thesis
                JOIN Department ON Department.DepID = Thesis.DepID
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID
                JOIN Major ON Major.MajID = Thesis.MajID
                WHERE Thesis.DepID = ?
                ORDER BY Thesis.TimeStamp DESC
            `;
            connection.query(query, [DepID], (error, results) => {
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                connection.end();
                return res.json({ status: "ok", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }
    static async getThesisByDepartmentAll(req, res) {
        const connection = connectToMySQL();
        try {
            const query = `
                SELECT * FROM Thesis
                JOIN Department ON Department.DepID = Thesis.DepID
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID
                JOIN Major ON Major.MajID = Thesis.MajID
                ORDER BY Thesis.TimeStamp DESC
            `;
            connection.query(query, (error, results) => {
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                connection.end();
                return res.json({ status: "ok", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }
    static async getThesisByFacultyAll(req, res) {
        const connection = connectToMySQL();
        try {
            const query = `
                SELECT * FROM Thesis 
                JOIN Department ON Department.DepID = Thesis.DepID 
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID 
                JOIN Major ON Major.MajID = Thesis.MajID 
                ORDER BY Thesis.TimeStamp DESC
            `;

            connection.query(query, (error, results) => {
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                connection.end();
                return res.json({ status: "ok", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }


    static async getThesisByMajorAll(req, res) {
        try {
            const connection = connectToMySQL();
            const query = `
                SELECT Thesis.*, 
                       Department.DepName, Department.FacultyID, 
                       Faculty.FacultyName, 
                       Advisor.ADFirstName, Advisor.ADLastName, Advisor.ADPhone,
                       Major.MajName 
                FROM Thesis
                JOIN Department ON Department.DepID = Thesis.DepID
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID
                JOIN Major ON Major.MajID = Thesis.MajID
                ORDER BY Thesis.TimeStamp DESC
            `;
            connection.query(query, (error, results) => {
                connection.end();
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                return res.status(200).json({ status: "ok", data: results });
            });
        } catch (error) {
            return res.status(500).json({ message: error.message });
        }
    }
    static async getThesisByMajor(req, res) {
        const connection = connectToMySQL();
        try {
            const { MajID } = req.params;
            const query = `
                SELECT * FROM Thesis
                JOIN Department ON Department.DepID = Thesis.DepID
                JOIN Faculty ON Faculty.FacultyID = Department.FacultyID
                JOIN Advisor ON Advisor.ADID = Thesis.ADID
                JOIN Major ON Major.MajID = Thesis.MajID
                WHERE Thesis.MajID = ?
                ORDER BY Thesis.TimeStamp DESC
            `;
            connection.query(query, [MajID], (error, results) => {
                if (error) {
                    return res.status(500).json({ message: "Database error", error });
                }
                connection.end();
                return res.json({ status: "ok", data: results });
            });
        } catch (error) {
            connection.end();
            return res.status(500).json({ message: error.message });
        }
    }




}

module.exports = ThesisController;
