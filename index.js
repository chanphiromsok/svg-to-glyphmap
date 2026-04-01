const fs = require("fs");
const path = require("path");
const { glob } = require("glob");
const { pipeline } = require("stream/promises");

const baseDir = "../web";
const destinationDir = "copied_icons";
fs.mkdirSync(destinationDir, { recursive: true });
glob(`${baseDir}/*/`) // Match folders like "test2/1x_mobiledata/"
  .then(async (folders) => {
    for (const folder of folders) {
      // Extract folder name (e.g., "1x_mobiledata")
      const folderPath = folder.replace(/\/$/, ""); // Remove trailing slash
      const folderName = path.basename(folderPath);
      
      // Define both regular and fill versions
      const filesToCopy = [
        { pattern: `${folderName}_wght300_20px.svg`, suffix: '' },
        { pattern: `${folderName}_wghtfill1_20px.svg`, suffix: '_fill' }
      ];

      for (const file of filesToCopy) {
        const expectedFilePath = path.join(
          folderPath,
          "materialsymbolsrounded",
          file.pattern
        );

        // Check if the file exists
        if (fs.existsSync(expectedFilePath)) {
          console.log(`Found matching file: ${expectedFilePath}`);
          // Destination path (e.g., "copied_icons/1x_mobiledata.svg" or "copied_icons/1x_mobiledata_fill.svg")
          const destinationPath = path.join(destinationDir, `${folderName}${file.suffix}.svg`);
          // Copy with streams
          const readStream = fs.createReadStream(expectedFilePath);
          const writeStream = fs.createWriteStream(destinationPath);
          try {
            await pipeline(readStream, writeStream);
            console.log(`Copied: ${folderName}${file.suffix}.svg`);
          } catch (err) {
            console.error(`Error copying ${folderName}${file.suffix}.svg:`, err);
          }
        } else {
          console.log(`No matching file in folder: ${folderName} (${file.pattern})`);
        }
      }
    }
  })
  .catch((err) => {
    console.error("Error finding folders:", err);
  });
