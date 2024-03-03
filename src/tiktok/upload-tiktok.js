const axios = require("axios");
const pLimit = require("p-limit");

const {
	calculateStringSha256,
	hexEncodedHash,
	encodedData,
} = require("../utils/helper");
const { sliceFileIntoChunks } = require("./helper");
const { Blob } = require("buffer");

const limit = pLimit(3);

const cookie =
	"tt_chain_token=0PRni3m53Dmp8YIRsk0RUA==; passport_csrf_token=5f5ac7ee18ad8a2f5a8f1a24a96a8714; passport_csrf_token_default=5f5ac7ee18ad8a2f5a8f1a24a96a8714; multi_sids=7338425690621101057%3A4cd6224b7ab894c45f7ca505ef30c430; cmpl_token=AgQQAPOqF-RO0rXpve98IJ04_7bN4kCJP4AhYNETow; passport_auth_status=cf3583790a7efe91620d6910060f60d2%2C; passport_auth_status_ss=cf3583790a7efe91620d6910060f60d2%2C; sid_guard=4cd6224b7ab894c45f7ca505ef30c430%7C1708697724%7C15552000%7CWed%2C+21-Aug-2024+14%3A15%3A24+GMT; uid_tt=afb4e7d6fe72c985ce2fb52865067cb6f581c3a0bce8826770b41227f0c6505f; uid_tt_ss=afb4e7d6fe72c985ce2fb52865067cb6f581c3a0bce8826770b41227f0c6505f; sid_tt=4cd6224b7ab894c45f7ca505ef30c430; sessionid=4cd6224b7ab894c45f7ca505ef30c430; sessionid_ss=4cd6224b7ab894c45f7ca505ef30c430; sid_ucp_v1=1.0.0-KDUxNDBiZDFjZDE1OWJiMDViNzQ0OWI5NDJkZThkMzMzYjViOTViNDcKHwiBiMmgj-nU62UQ_NDirgYYswsgDDDdqd2uBjgIQBIQAxoGbWFsaXZhIiA0Y2Q2MjI0YjdhYjg5NGM0NWY3Y2E1MDVlZjMwYzQzMA; ssid_ucp_v1=1.0.0-KDUxNDBiZDFjZDE1OWJiMDViNzQ0OWI5NDJkZThkMzMzYjViOTViNDcKHwiBiMmgj-nU62UQ_NDirgYYswsgDDDdqd2uBjgIQBIQAxoGbWFsaXZhIiA0Y2Q2MjI0YjdhYjg5NGM0NWY3Y2E1MDVlZjMwYzQzMA; store-idc=alisg; store-country-code=jp; store-country-code-src=uid; tt-target-idc=alisg; tt-target-idc-sign=nXfiLqEYMSZEseW9SpgHjpkri19ARM_LY7nvuzk4-zH8Vbv5wxA2x5yK4rtPWyHDiX84GjwcOvLcjNYuo7Qy_B0Q8XbwFWAwbC3Q-313RBUTcbfKcgg9daRzgn4cZWJvb9bilQmQFQKQAQnpIL12zs1DkRW9yq6nery__hNDK07Uz-BoAA0QkMi58NZYohnXnNtZwE8PM0FyR4Qd57pi3PAOiA2yp0YAH-4rjEuHvtKG-lKE4AOd52mqc8c1AG4g8BcgsyWplztHQ4KmkFCOohAw5ofRQ7BcKGoiAAIDX3hbuEmmbVgo87_glwvm1kIauujzi9A1qTzXcX0u6NnKaHxSeQaFCNhiDOvYK-SviyvEzqVuzYvzF_ipPfrl_XKehQZTRdEDYU3JTnLaV4PimLmQ1AS6PHdA9q8Nj0BGj_HaGqo83QYjqYLppyXWgNVkJ2jex4MTctz7A6z8qhGLWnWhFQcwr75kWslumIxRD4UHqrkEMhRqsK7D3-MwwQoC; _ga=GA1.1.1862633899.1708702966; lang_type=zh; _tea_utm_cache_3874=undefined; web_id=7338823300347069953; sso_auth_status_ads=10e3998ac50d194fb859f9e87b2fcad3; sso_auth_status_ss_ads=10e3998ac50d194fb859f9e87b2fcad3; s_v_web_id=verify_ltb8mpwf_RZ2mQSjF_C6bK_47A7_A5ai_ImcEHuVAbZF4; d_ticket_ads=2a3132429e0ddd1f25f2a6c95ac342bbf6149; msToken=mLzG4u74xEXEdpmWA7UPBdZrC33iEV4Wbammb6Tg5VRkqcdlM7ZKeNEpZ9sE1jLVRNfolVLJoISBN7iPT7ZClvd5Sx-FQmSs6IpJCtX3NYPcQdtbxtjK5I122DKxpRnc; passport_auth_status_ads=97c1329893481bf8ce56087e587f298c%2Cbab28481644306be26524da7dcc3c505; passport_auth_status_ss_ads=97c1329893481bf8ce56087e587f298c%2Cbab28481644306be26524da7dcc3c505; sso_uid_tt_ads=9600de3c6bf64326e672d5b16be2b3a7fb17c01b55a32dbabdbd519fb1052f1c; sso_uid_tt_ss_ads=9600de3c6bf64326e672d5b16be2b3a7fb17c01b55a32dbabdbd519fb1052f1c; sso_user_ads=339b660cdac2bb80851a47f963727ba8; sso_user_ss_ads=339b660cdac2bb80851a47f963727ba8; sid_ucp_sso_v1_ads=1.0.0-KDRmN2QxNmZiZWQ2ZjAzNmM5MmQ3OTllMDI4NjI3YWZlNGY3ZGI0ODEKHwiBiJaAxJ-v7GUQwuuQrwYYzCQgDDCX-uKuBjgIQBIQAxoDc2cxIiAzMzliNjYwY2RhYzJiYjgwODUxYTQ3Zjk2MzcyN2JhOA; ssid_ucp_sso_v1_ads=1.0.0-KDRmN2QxNmZiZWQ2ZjAzNmM5MmQ3OTllMDI4NjI3YWZlNGY3ZGI0ODEKHwiBiJaAxJ-v7GUQwuuQrwYYzCQgDDCX-uKuBjgIQBIQAxoDc2cxIiAzMzliNjYwY2RhYzJiYjgwODUxYTQ3Zjk2MzcyN2JhOA; sid_guard_ads=3450635007ee239fcea37f5574cffe4f%7C1709454786%7C5184000%7CThu%2C+02-May-2024+08%3A33%3A06+GMT; uid_tt_ads=86dabdc8449a5f62579cde6f59b20e3160cabeeac8d935a81e412a97f6923f6b; uid_tt_ss_ads=86dabdc8449a5f62579cde6f59b20e3160cabeeac8d935a81e412a97f6923f6b; sid_tt_ads=3450635007ee239fcea37f5574cffe4f; sessionid_ads=3450635007ee239fcea37f5574cffe4f; sessionid_ss_ads=3450635007ee239fcea37f5574cffe4f; sid_ucp_v1_ads=1.0.0-KGJhMTU1Yjg2ODk0ZGUwMGIyZGZjN2IyODIzMmViN2IwMmMxMzYyODEKGQiBiJaAxJ-v7GUQwuuQrwYYzCQgDDgIQBIQAxoDc2cxIiAzNDUwNjM1MDA3ZWUyMzlmY2VhMzdmNTU3NGNmZmU0Zg; ssid_ucp_v1_ads=1.0.0-KGJhMTU1Yjg2ODk0ZGUwMGIyZGZjN2IyODIzMmViN2IwMmMxMzYyODEKGQiBiJaAxJ-v7GUQwuuQrwYYzCQgDDgIQBIQAxoDc2cxIiAzNDUwNjM1MDA3ZWUyMzlmY2VhMzdmNTU3NGNmZmU0Zg; odin_tt=8912a7a869353362e52eae58f124ed1ac04341b5cb531d36b06d8efbe890990478c3887b8d04d7c6f2c382191a8a5ecb; msToken=DKyz8N_amq_XEzCm_O-jzGqznyK1oJpu_ik1OWEiVxy9x8JeF9oRpFNtkBqdFkEezqhM8ZYZEBJt4KpYXGfI2jdT2vjE5Ue_8_UemiZ1IZ-4PMEdPBoM; _ga_QQM0HPKD40=GS1.1.1709453578.10.1.1709454789.43.0.0; x-creative-csrf-token=XLkhKmJQ-zg6ejqPKgPeIDpN1iNn_Qg0taqk; ttwid=1%7CGFYIquuBcmrDAS85hWXOCLjIA2TqvGlN1BrzXYC6QGg%7C1709454790%7C10cde0b1d3db2bc0dc3cb93963783a339bdc96ee62d3fdb18b6a0c17cf7514a6; i18next=zh";
const userId = 7338823384392107009;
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

const genterateUploadData = (data) => {
	const {
		Result: {
			InnerUploadAddress: { UploadNodes },
		},
	} = data;
	const uploadNode = UploadNodes[1];
	const storeInfo = uploadNode?.StoreInfos?.[0];
	const bucketUrl = storeInfo.StoreUri;
	const signature = storeInfo.Auth;
	const uploadDomain = uploadNode.UploadHost;
	return { bucketUrl, signature, uploadDomain };
};

const genterateUploadUrl = (uploadDomain, bucketUrl) =>
	`https://${uploadDomain}/upload/v1/${bucketUrl}`;

let GLOBAL_CACHE_TOKEN = {};
const getToken = async () => {
	console.log("GLOBAL_CACHE_TOKEN", GLOBAL_CACHE_TOKEN);
	// if (
	// 	GLOBAL_CACHE_TOKEN.ExpiredTime &&
	// 	GLOBAL_CACHE_TOKEN.SecretAccessKey &&
	// 	GLOBAL_CACHE_TOKEN.SessionToken &&
	// 	GLOBAL_CACHE_TOKEN.AccessKeyId &&
	// 	new Date().getTime() < new Date(GLOBAL_CACHE_TOKEN.ExpiredTime)
	// ) {
	// 	return GLOBAL_CACHE_TOKEN;
	// }
	const { data = {} } = await axios(getTokenUrl, {
		headers: {
			cookie,
			"X-Creative-Csrf-Token": "1EH9V7NQ-MWb06atp-RstitYD8xDg4bPfNZw",
			"X-csrftoken": "",
		},
	});
	GLOBAL_CACHE_TOKEN = data;
	return data;
};

const getUploadInfo = async ({
	fileSize,
	SessionToken,
	AccessKeyId,
	SecretAccessKey,
}) => {
	const amzDate = generateAmzDate();
	const params = {
		Action: "ApplyUploadInner",
		FileSize: fileSize,
		FileType: "video",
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
	const res = await axios.get(getUploadInfoUrl, {
		headers: {
			authorization,
			...amzHeaders,
		},
		params,
	});
	return res.data;
};

const getUploadId = async (url, signature) => {
	const res = await axios(url, {
		method: "POST",
		headers: {
			Authorization: signature,
			"Content-Type": "multipart/form-data",
			"X-Storage-U": encodeURIComponent(userId),
		},
		params: { phase: "init", uploadmode: "part" },
	});
	return res.data;
};

const batchUploadVideo = async ({ url, signature, uploadId, file }) => {
	const chunks = sliceFileIntoChunks(file.filepath);
	if (chunks?.length <= 0) return;
	const res = await Promise.all(
		chunks.map((v, index) =>
			limit(
				() =>axios.post(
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
		)
	);
	const uploadFail = res.find((v) => v.data.code !== 2000);
	if (!!uploadFail) {
		throw new Error("上传失败");
	}
	const crc32Text = chunks
		.map((v, index) => `${index + 1}:${v.crc32}`)
		.join(",");
	const finishData = await axios.post(url, crc32Text, {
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
		throw new Error("上传失败");
	}
};

const genterateUrl = (bucketUrl) => {
	return tiktokCdnUrl + bucketUrl;
};

module.exports = async (file) => {
	const fileSize = file.size;
	const { SessionToken, AccessKeyId, SecretAccessKey } = await getToken();
	console.log(
		"SessionToken, AccessKeyId, SecretAccessKey ",
		SessionToken,
		AccessKeyId,
		SecretAccessKey
	);
	const res = await getUploadInfo({
		fileSize,
		SessionToken,
		AccessKeyId,
		SecretAccessKey,
	});
	const { bucketUrl, uploadDomain, signature } = genterateUploadData(res);
	console.log(
		"bucketUrl, uploadDomain, signature",
		bucketUrl,
		uploadDomain,
		signature
	);
	const uploadUrl = genterateUploadUrl(uploadDomain, bucketUrl);
	const uploadRes = await getUploadId(uploadUrl, signature);
	const uploadId = uploadRes?.data?.uploadid;
	if (!uploadId) {
		throw new Error("上传失败");
	}
	await batchUploadVideo({ uploadId, file, url: uploadUrl, signature });
	return genterateUrl(bucketUrl);
};
