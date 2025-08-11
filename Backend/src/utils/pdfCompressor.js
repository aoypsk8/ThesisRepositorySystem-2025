const fs = require('fs');
const path = require('path');
const { PDFDocument } = require('pdf-lib');

class PDFCompressor {
    static async compressPDF(inputPath, maxSizeBytes = 10 * 1024 * 1024) {
        try {
            const inputStats = fs.statSync(inputPath);
            console.log(`Original PDF size: ${(inputStats.size / 1024 / 1024).toFixed(2)}MB`);
            
            // If file is already under the limit, return original
            if (inputStats.size <= maxSizeBytes) {
                console.log('PDF is already under size limit');
                return inputPath;
            }

            // Read the PDF
            const existingPdfBytes = fs.readFileSync(inputPath);
            const pdfDoc = await PDFDocument.load(existingPdfBytes);
            
            // Create output path
            const outputPath = inputPath.replace('.pdf', '-compressed.pdf');
            
            // Save with compression
            const pdfBytes = await pdfDoc.save({
                useObjectStreams: false,
                addDefaultPage: false,
                objectsPerTick: 50,
                updateFieldAppearances: false
            });
            
            // Write compressed PDF
            fs.writeFileSync(outputPath, pdfBytes);
            
            const outputStats = fs.statSync(outputPath);
            const compressionRatio = ((inputStats.size - outputStats.size) / inputStats.size * 100).toFixed(1);
            
            console.log(`Compressed PDF size: ${(outputStats.size / 1024 / 1024).toFixed(2)}MB`);
            console.log(`Compression ratio: ${compressionRatio}%`);
            
            // If still too large, try more aggressive compression
            if (outputStats.size > maxSizeBytes) {
                console.log('Still too large, trying aggressive compression...');
                return await this.aggressiveCompress(pdfDoc, outputPath, maxSizeBytes);
            }
            
            return outputPath;
            
        } catch (error) {
            console.error('PDF compression error:', error);
            return inputPath; // Return original if compression fails
        }
    }
    
    static async aggressiveCompress(pdfDoc, outputPath, maxSizeBytes) {
        try {
            // Remove metadata and unnecessary data
            pdfDoc.setTitle('');
            pdfDoc.setAuthor('');
            pdfDoc.setSubject('');
            pdfDoc.setKeywords([]);
            pdfDoc.setProducer('');
            pdfDoc.setCreator('');
            
            // Save with maximum compression
            const pdfBytes = await pdfDoc.save({
                useObjectStreams: true,
                addDefaultPage: false,
                objectsPerTick: 100,
                updateFieldAppearances: false
            });
            
            fs.writeFileSync(outputPath, pdfBytes);
            
            const finalStats = fs.statSync(outputPath);
            console.log(`Aggressively compressed size: ${(finalStats.size / 1024 / 1024).toFixed(2)}MB`);
            
            return outputPath;
            
        } catch (error) {
            console.error('Aggressive compression failed:', error);
            return outputPath;
        }
    }
    
    static cleanupTempFiles(filePaths) {
        filePaths.forEach(filePath => {
            if (fs.existsSync(filePath)) {
                try {
                    fs.unlinkSync(filePath);
                    console.log(`Cleaned up: ${filePath}`);
                } catch (error) {
                    console.error(`Error cleaning up ${filePath}:`, error);
                }
            }
        });
    }
}

module.exports = PDFCompressor;