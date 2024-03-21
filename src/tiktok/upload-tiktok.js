const axios = require("axios");
const {
	calculateStringSha256,
	hexEncodedHash,
	encodedData,
	getRandomUser,
	getFileMediaType,
} = require("../utils/helper");
const { sliceFileIntoChunks } = require("./helper");
const { Blob } = require("buffer");
const logger = require("../utils/logger");

const axiosInstance = axios.create({
	retry: 3,
	retryDelay: 50,
});

// 添加响应拦截器
axiosInstance.interceptors.response.use(
	(response) => response,
	(error) => {
		logger.info('interceptors.error' + JSON.stringify(error))
		const { response } = error;
		const { config } = response;
		// 检查是否需要重试
		if (config?.retry > 0) {
			const retry = config?.retry - 1;
			// 延迟一段时间后重新发起请求
			return new Promise((resolve) =>
				setTimeout(
					() => resolve(axiosInstance({ ...config, retry })),
					config.retryDelay
				)
			);
		}
		// 请求失败，无需重试
		return Promise.reject(response || error);
	}
);



const getTokenUrl =
	"https://ads.tiktok.com/creative_tool_server/cc/image/token/";
const getUploadInfoUrl = "https://vod-ap-singapore-1.bytevcloudapi.com/";
const tiktokCdnUrl = "https://lf16-secsdk.bitssec.com/obj/";

const generateAmzDate = () => {
	const date = new Date();
	return date
		.toISOString()
		.replace(/\.\d{3}Z$/, "Z")
		.replace(/[:\-]|\.\d{3}/g, "");
};

const region = "us-east-1";
const serviceName = "vod";
const u = "aws4_request";
const SignedHeaders = "x-amz-date;x-amz-security-token";
const generateSingleKey = (SecretAccessKey, date, region, serviceName) => {
	const i = calculateStringSha256("AWS4" + SecretAccessKey, date);
	const o = calculateStringSha256(i, region);
	const a = calculateStringSha256(o, serviceName);
	return calculateStringSha256(a, u);
};
const canonicalHeaders = (amzHeaders) => {
	return Object.entries(amzHeaders)
		.map(([key, value]) => `${key}:${value}`)
		.join("\n");
};
const canonicalString = (params, amzHeaders) => {
	const e = [];
	const pathname = "/";
	e.push("GET");
	e.push(pathname);
	e.push(encodedData(params));
	e.push("".concat(canonicalHeaders(amzHeaders), "\n"));
	e.push(SignedHeaders);
	e.push(hexEncodedHash(""));
	return e.join("\n");
};
const stringToSign = (amzDate, date, params, amzHeaders) => {
	const t = [];
	t.push("AWS4-HMAC-SHA256");
	t.push(amzDate);
	t.push([date, region, serviceName, u].join("/"));
	t.push(hexEncodedHash(canonicalString(params, amzHeaders)));
	return t.join("\n");
};

const generateSignature = (
	SecretAccessKey,
	amzDate,
	date,
	params,
	amzHeaders
) => {
	return calculateStringSha256(
		generateSingleKey(SecretAccessKey, date, region, serviceName),
		stringToSign(amzDate, date, params, amzHeaders)
	).toString("hex");
};

const generateAuthorization = (
	SecretAccessKey,
	AccessKeyId,
	amzDate,
	params,
	amzHeaders
) => {
	const date = amzDate.substring(0, 8);
	return [
		[
			`AWS4-HMAC-SHA256 Credential=${AccessKeyId}`,
			date,
			region,
			serviceName,
			u,
		].join("/"),
		`SignedHeaders=${SignedHeaders}`,
		`Signature=${generateSignature(
			SecretAccessKey,
			amzDate,
			date,
			params,
			amzHeaders
		)}`,
	].join(", ");
};

const generateUploadData = (data) => {
	const {
		Result: {
			InnerUploadAddress: { UploadNodes },
		},
	} = data;
	const uploadNode = UploadNodes[1] || UploadNodes[0];
	const storeInfo = uploadNode?.StoreInfos?.[0];
	const bucketUrl = storeInfo.StoreUri;
	const signature = storeInfo.Auth;
	const uploadDomain = uploadNode.UploadHost;
	return { bucketUrl, signature, uploadDomain };
};

const generateUploadUrl = (uploadDomain, bucketUrl) =>
	`https://${uploadDomain}/upload/v1/${bucketUrl}`;

const getToken = async (cookie) => {
	const { data = {} } = await axiosInstance(getTokenUrl, {
		headers: {
			cookie,
			"X-Creative-Csrf-Token": "2Ap7Bx32-46utAtPoLtRGisSqMebCpaIEbWw",
			"X-csrftoken": "",
		},
	});
	return data;
};

const getUploadInfo = async ({
	fileType,
	fileSize,
	SessionToken,
	AccessKeyId,
	SecretAccessKey,
}) => {
	const amzDate = generateAmzDate();
	const params = {
		Action: "ApplyUploadInner",
		FileSize: fileSize,
		FileType: fileType,
		IsInner: "1",
		SpaceName: "ad_site",
		Version: "2020-11-19",
		s: Math.random().toString(36).substring(2),
	};
	const amzHeaders = {
		"x-amz-date": amzDate,
		"x-amz-security-token": SessionToken,
	};
	const authorization = generateAuthorization(
		SecretAccessKey,
		AccessKeyId,
		amzDate,
		params,
		amzHeaders
	);
	const res = await axiosInstance.get(getUploadInfoUrl, {
		headers: {
			authorization,
			...amzHeaders,
		},
		params,
	});
	return res.data;
};

const getUploadId = async ({ url, signature, userId }) => {
	const res = await axiosInstance(url, {
		method: "POST",
		headers: {
			Authorization: signature,
			"Content-Type":
				"multipart/form-data; boundary=----WebKitFormBoundaryGMuPCq9UpwZLT4jA",
			"X-Storage-U": encodeURIComponent(userId),
		},
		params: { phase: "init", uploadmode: "part" },
		body: "----WebKitFormBoundaryGMuPCq9UpwZLT4jA\r\n",
	});
	return res.data;
};

const batchUploadVideo = async ({ url, signature, uploadId, file, userId }) => {
	const chunks = sliceFileIntoChunks(file.filepath);
	if (chunks?.length <= 0) return;
	const res = await Promise.all(
		chunks.map((v, index) =>
			axiosInstance.post(
				url,
				new Blob([v.chunkData], { type: "application/octet-stream" }),
				{
					headers: {
						Authorization: signature,
						"Content-Type": "application/octet-stream",
						"content-disposition": 'attachment; filename="undefined"',
						"X-Storage-U": encodeURIComponent(userId),
						"Content-Crc32": v.crc32,
					},
					params: {
						uploadid: uploadId,
						part_number: index + 1,
						phase: "transfer",
					},
				}
			)
		)
	);
	const uploadFail = res.find((v) => v.data.code !== 2000);
	if (!!uploadFail) {
		logger.error('上传失败==' + JSON.stringify({ res }))
		throw new Error("分片上传失败");
	}
	const crc32Text = chunks
		.map((v, index) => `${index + 1}:${v.crc32}`)
		.join(",");
	const finishData = await axiosInstance.post(url, crc32Text, {
		headers: {
			"content-type": "text/plain;charset=UTF-8",
			Authorization: signature,
			"X-Storage-U": encodeURIComponent(userId),
		},
		params: {
			uploadmode: "part",
			phase: "finish",
			uploadid: uploadId,
		},
	});
	if (finishData?.data?.code !== 2000) {
		logger.error('上传失败==' + JSON.stringify({ finishData }))
		throw new Error("上传失败");
	}
};

const generateUrl = (bucketUrl) => {
	return tiktokCdnUrl + bucketUrl;
};

module.exports = async (file) => {
	const accountList = process.env.SAVE_TIKTOK_ACCOUNT_LIST;
	if (accountList.length <= 0) {
		logger.error('获取存储账号信息失败==' + JSON.stringify({ accountList }))
		throw new Error("获取存储账号信息失败");
	}
	const { userId, cookie } = getRandomUser(accountList);
	const fileSize = file.size;
	const { SessionToken, AccessKeyId, SecretAccessKey } = await getToken(cookie);
	if (!(SessionToken && AccessKeyId && SecretAccessKey)) {
		logger.error('获取上传Token失败==' + JSON.stringify({ SessionToken, AccessKeyId, SecretAccessKey }))
		throw new Error("获取上传Token失败");
	}
	const res = await getUploadInfo({
		fileType: getFileMediaType(file?.mimetype),
		fileSize,
		SessionToken,
		AccessKeyId,
		SecretAccessKey,
	});
	if(res?.Result?.InnerUploadAddress?.UploadNodes?.length <=0) {
		logger.error('获取上传地址失败==' + JSON.stringify(res))
		throw new Error('获取上传地址失败');
	}
	const { bucketUrl, uploadDomain, signature } = generateUploadData(res);
	const uploadUrl = generateUploadUrl(uploadDomain, bucketUrl);
	const uploadRes = await getUploadId({ url: uploadUrl, signature, userId });
	const uploadId = uploadRes?.data?.uploadid;

	if (!uploadId) {
		logger.error('获取上传Id失败==' + JSON.stringify(uploadRes))
		throw new Error("获取上传Id失败");
	}
	await batchUploadVideo({ uploadId, file, url: uploadUrl, signature, userId });
	return generateUrl(bucketUrl);
};
