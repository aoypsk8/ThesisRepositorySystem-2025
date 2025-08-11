// otpService.js
const { authenticator } = require('otplib');

/**
 * Generates a new OTP secret.
 * @returns {string} The OTP secret.
 */
const generateSecret = () => {
    return authenticator.generateSecret();
};

/**
 * Generates a new OTP based on the given secret.
 * @param {string} secret - The OTP secret.
 * @returns {string} The generated OTP.
 */
const generateOTP = (secret) => {
    return authenticator.generate(secret);
};

/**
 * Verifies the given OTP against the secret.
 * @param {string} otp - The OTP to verify.
 * @param {string} secret - The OTP secret.
 * @returns {boolean} Whether the OTP is valid or not.
 */
const verifyOTP = (otp, secret) => {
    return authenticator.check(otp, secret);
};

module.exports = {
    generateSecret,
    generateOTP,
    verifyOTP,
};
