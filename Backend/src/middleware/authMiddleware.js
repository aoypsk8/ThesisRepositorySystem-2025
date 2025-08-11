const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

class MiddleWare {
    // Generate token
    static GenerateToken = async (data) => {
        try {
            var token = jwt.sign(data, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });
            return token;
        } catch (error) {
            throw error;
        }
    };
    static verifyAdmin = (req, res, next) => {
        const token = req.headers['authorization'];
        if (!token) {
            return res.status(403).json({ message: 'Token is required!' });
        }
        jwt.verify(token.split(" ")[1], process.env.JWT_SECRET_KEY, (err, decoded) => {
            if (err) {
                return res.status(401).json({ message: 'Invalid Token!' });
            }
            req.user = decoded;

            if (req.user.RoleName !== 'Admin') {
                return res.status(403).json({ message: 'Forbidden: Admins only' });
            }

            next(); // Proceed to the next middleware or route handler
        });
    };
    static verifyAdminAndTeacher = (req, res, next) => {
        const token = req.headers['authorization'];
        if (!token) {
            return res.status(403).json({ message: 'Token is required!' });
        }
        jwt.verify(token.split(" ")[1], process.env.JWT_SECRET_KEY, (err, decoded) => {
            if (err) {
                return res.status(401).json({ message: 'Invalid Token!' });
            }
            req.user = decoded;

            if (req.user.RoleName !== 'Admin' && req.user.RoleName !== 'Teacher') {
                return res.status(403).json({ message: 'Forbidden: Teacher,Admins only' });
            }

            next(); // Proceed to the next middleware or route handler
        });
    };

    // Verify token and check for normal user role
    static verifyUser = (req, res, next) => {
        const token = req.headers['authorization'];
        if (!token) {
            return res.status(403).json({ message: 'Token is required!' });
        }
        jwt.verify(token.split(" ")[1], process.env.JWT_SECRET_KEY, (err, decoded) => {
            if (err) {
                return res.status(401).json({ message: 'Invalid Token!' });
            }
            next(); // Proceed to the next middleware or route handler
        });
    };

}

module.exports = MiddleWare;
