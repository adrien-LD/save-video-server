const fs = require("fs");
const { calculateFileMD5 } = require("../utils/helper");

const splitFileIntoChunks = async (file, chunkSize) => {
	// 读取上传文件的数据
	const fileData = await fs.promises.readFile(file.filepath);
	const blobFileData = new Blob([fileData]);
	// 计算原始文件的 MD5 值
	const originalFileMD5 = calculateFileMD5(blobFileData);
	const fileSize = file.size;
	const totalChunks = Math.ceil(fileSize / chunkSize);
	const chunkList = [];
	for (let i = 0; i < totalChunks; i++) {
		const start = i * chunkSize;
		const end = Math.min(start + chunkSize, fileSize);
		const chunkData = blobFileData.slice(start, end);
		// 计算每片的 MD5 值
		const md5 = calculateFileMD5(chunkData);
		chunkList.push({ md5, chunkData, chunkSize: end - start });
	}
	return { originalFileMD5, chunkList, chunkNum: totalChunks };
};

module.exports = {
	splitFileIntoChunks,
};
