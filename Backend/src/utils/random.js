function generateRandomNumber(length) {
    const min = Math.pow(10, length - 1); // Minimum value with the given length
    const max = Math.pow(10, length) - 1; // Maximum value with the given length
    return Math.floor(Math.random() * (max - min + 1)) + min;
}


module.exports = generateRandomNumber;
