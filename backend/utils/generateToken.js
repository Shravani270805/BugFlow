const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn: "2h",
            algorithm: "HS256"
        }
    );
};

module.exports = generateToken;