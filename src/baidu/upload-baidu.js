const axios = require("axios");
const { encodedData, getFileType } = require("../utils/helper");
const { splitFileIntoChunks } = require("./helper");

const beforeUploadUrl =
	"https://tieba.baidu.com/fileupload/pc/uploadBlockFirst";
const chunkUploadUrl = "https://tieba.baidu.com/fileupload/pc/uploadBlockNew";
const afterUploadUrl = "https://tieba.baidu.com/fileupload/pc/uploadBlockLast";
const baiduCdn = "https://bos.nj.bpc.baidu.com/tieba-movideo/";
const tbs = "a5408852fe70497d1708761629";
const cookie =
	'newlogin=1; USER_JUMP=-1; Hm_lvt_98b9d8c2fd6608d564bf2ac2ae642948=1708703609; st_key_id=17; BDUSS=pPfkRrWm5rc09rSEJVbU9jSkVkZkxSdVNjN1JWVGJwVTZMdGMyemNQLWdUQUJtRVFBQUFBJCQAAAAAAAAAAAEAAAC2DKqIQWRpcmVuMQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKC~2GWgv9hlTV; BDUSS_BFESS=pPfkRrWm5rc09rSEJVbU9jSkVkZkxSdVNjN1JWVGJwVTZMdGMyemNQLWdUQUJtRVFBQUFBJCQAAAAAAAAAAAEAAAC2DKqIQWRpcmVuMQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKC~2GWgv9hlTV; STOKEN=051816fbe4552700a1379bc4e12f2c70123244fda49c8f2a9a884860d0ed1f50; BAIDUID=F7803C4EF678A4C0C6374092242B2714:FG=1; BIDUPSID=F7803C4EF678A4C0C6374092242B2714; PSTM=1708703786; H_PS_PSSID=40008_40171_40201_40207_40211_40223_40061_40247_40265_40080_40295_40291_40287_40286; BDORZ=B490B5EBF6F3CD402E515D22BCDA1598; BDRCVFR[feWj1Vr5u3D]=I67x6TjHwwYf0; delPer=0; PSINO=3; BAIDUID_BFESS=F7803C4EF678A4C0C6374092242B2714:FG=1; ZFY=kjBw:AjNCojY6LWoxm4H29nWutI0qotC6d9W8s8ADY3U:C; BAIDU_WISE_UID=wapp_1708703891916_132; 2292845750_FRSVideoUploadTip=1; video_bubble2292845750=1; arialoadData=false; Hm_lpvt_98b9d8c2fd6608d564bf2ac2ae642948=1708704474; XFI=b3bde300-d265-11ee-a71a-ed77d434595b; st_data=b87d6b5069dcd5a41b8137dc4948c46c5554025b7c895861ca62915d7d0385205ca553e5a57f59979a7872b7575f538a531b501d500d7d91e5cdbb88d533b003d813b6768f31425fa928443cd3b157275800bc3ab8ba6f2d945fa8cb42522c84a6dc3dcf422b03a6f61a5d55e58eb572d35a496e054d08717190c12a32b14682dc56667bc14e92c933f3f5c4463c37cb; st_sign=cb7d4af0; XFCS=A9B3CCFD28F9EC1947C2CBD44946595BBA20DD02A17292A87423F01BA1758B48; XFT=QD1vEGrkGiHWwHBKt9mqsXLY78M0q4d1q70qW/lodRw=; RT="z=1&dm=baidu.com&si=283e0f0e-feef-4d54-8ffb-77cac7c2505f&ss=lt03uw5y&sl=0&tt=0&bcn=https%3A%2F%2Ffclog.baidu.com%2Flog%2Fweirwood%3Ftype%3Dperf"';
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
	});
	console.log("reswqqwqw", res);
	const url = res?.data?.data?.download_url;
	if (!url) {
		throw new Error("上传失败");
	}
	return replaceBaiduUrl(url);
};
module.exports = uploadBaidu;
