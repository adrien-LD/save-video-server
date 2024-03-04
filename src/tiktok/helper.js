const fs = require("fs");
const crc32Sync = require("crc/crc32");

const getFileSliceSize = (size) => {
	var n = 1048576;
	return size <= 200 * n && 2 * n <= size ? 5 * n : size;
};

const sliceFileIntoChunks = (filePath) => {
	const fileStats = fs.statSync(filePath);
	const fileSize = fileStats.size;
	const fileBuffer = fs.readFileSync(filePath);
	const chunkSize = getFileSliceSize(fileSize);

	const chunks = [];
	let start = 0;
	let end = 0;

	while (end < fileSize) {
		end = Math.min(start + chunkSize, fileSize);
		const chunk = fileBuffer.slice(start, end);
		const crc = crc32Sync(chunk).toString(16).padStart(8, '0');;
		chunks.push({
			start,
			end,
			chunkData: chunk,
			crc32: crc,
		});
		start = end;
	}
	return chunks;
};

module.exports = {
	sliceFileIntoChunks
};
