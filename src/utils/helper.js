const crypto = require("crypto");

const calculateStringSha256 = (secretKey, message) => {
	const hmac = crypto.createHmac("sha256", secretKey);
	hmac.update(message);
	return hmac.digest();
};

const hexEncodedHash = (message) => {
	return crypto.createHash('sha256').update(message).digest('hex');
}

// 计算文件的 MD5 值
const calculateFileMD5 = (fileData) => {
	const md5Hash = crypto.createHash("md5");
	md5Hash.update(JSON.stringify(fileData));
	return md5Hash.digest("hex");
};

const encodedData = (data) =>
	Object.entries(data)
		.map(([key, value]) => {
			if (Array.isArray(value)) {
				return value
					.map((item, index) => `${key}[${index}]=${encodeURIComponent(item)}`)
					.join("&");
			} else {
				return `${key}=${encodeURIComponent(value)}`;
			}
		})
		.join("&");

const getFileType = (fileType) => fileType?.split("/").pop();

const getRandomUser = (accountStr) => {
	const array = JSON.parse(accountStr);
  const randomIndex = Math.floor(Math.random() * array.length);
  return array[randomIndex];
}

const sleep = (time) => new Promise((res) => setTimeout(res, time));

module.exports = {
	encodedData,
	getFileType,
	calculateStringSha256,
	hexEncodedHash,
	calculateFileMD5,
	getRandomUser,
	sleep
};
