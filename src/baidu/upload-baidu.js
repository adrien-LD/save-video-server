const axios = require("axios");
const { encodedData, getFileType, getRandomUser } = require("../utils/helper");
const { splitFileIntoChunks } = require("./helper");

const beforeUploadUrl =
	"https://tieba.baidu.com/fileupload/pc/uploadBlockFirst";
const chunkUploadUrl = "https://tieba.baidu.com/fileupload/pc/uploadBlockNew";
const afterUploadUrl = "https://tieba.baidu.com/fileupload/pc/uploadBlockLast";
const baiduCdn = "https://bos.nj.bpc.baidu.com/tieba-movideo/";
const chunkSize = 3145728;

const replaceBaiduUrl = (url) => {
	return baiduCdn + url.split("/").pop();
};

const generateFormData = (data) => {
	const formData = new FormData();
	Object.entries(data).forEach(([key, value]) => {
		formData.append(key, value);
	});
	return formData;
};

const splitChunkUpload = async ({
	chunkList,
	needBlockMd5List,
	uploadId,
	fileSize,
	fileType,
	fileMd5,
	cookie,
	tbs,
}) => {
	let needUploadBlocks = chunkList;
	console.log("needBlockMd5List", needBlockMd5List);
	if (needBlockMd5List.length) {
		needUploadBlocks.filter((v) => needBlockMd5List.includes(v.md5));
	}
	console.log("needUploadBlocks", needUploadBlocks);
	const blocksTotal = needUploadBlocks.length;
	const res = await Promise.all(
		needUploadBlocks.map((v, index) => {
			const data = generateFormData({
				block_no: index + 1,
				block_md5: v.md5,
				block_len: v.chunkSize,
				block_data: v.chunkData,
				total_len: fileSize,
				block_num: blocksTotal,
				file_format: fileType,
				tbs: tbs,
				file_md5: fileMd5,
				upload_id: uploadId,
			});
			return axios(chunkUploadUrl, {
				headers: {
					"Content-Type": "multipart/form-data",
					Cookie: cookie,
				},
				method: "POST",
				data,
			});
		})
	);
	console.log("res", res);
	const url =
		afterUploadUrl +
		"?" +
		encodedData({
			block_num: blocksTotal,
			total_len: fileSize,
			file_md5: fileMd5,
			file_format: fileType,
			tbs: tbs,
			upload_id: uploadId,
		});
	return await axios(url, { headers: { cookie } });
};

const uploadBaidu = async (file) => {
	const {cookie, tbs} = getRandomUser(process.env.SAVE_BAIDU_ACCOUNT_LIST);
	const { originalFileMD5, chunkList } = await splitFileIntoChunks(file, chunkSize);
	const fileType = getFileType(file?.mimetype);
	const fileSize = file.size;
	const params = encodedData({
		total_len: fileSize,
		file_format: fileType,
		tbs: tbs,
		file_md5: originalFileMD5,
		block_md5_list: chunkList.map((v) => v.md5),
	});
	const { data: { data } = {} } =
		(await axios(beforeUploadUrl, {
			headers: {
				"content-type": "application/x-www-form-urlencoded;charset=UTF-8",
				Cookie: cookie,
			},
			data: params,
			method: "POST",
		})) || {};
	const downLoadUrl = data?.download_url;
	// 如果文件已经上传过 会直接返回url;
	if (downLoadUrl) {
		return replaceBaiduUrl(downLoadUrl);
	}
	// 没返回 url也没返回 uploadId 则认为上传失败
	if (!data.upload_id) {
		throw new Error("上传失败");
	}

	// 此时认为文件还没有上传过，走一遍分片上传过程
	const res = await splitChunkUpload({
		chunkList,
		needBlockMd5List: Object.entries(data.need_block_md5_list).map(
			([, value]) => value
		),
		uploadId: data.upload_id,
		fileSize,
		fileType,
		fileMd5: originalFileMD5,
		cookie
	});
	console.log("reswqqwqw", res);
	const url = res?.data?.data?.download_url;
	if (!url) {
		throw new Error("上传失败");
	}
	return replaceBaiduUrl(url);
};
module.exports = uploadBaidu;
