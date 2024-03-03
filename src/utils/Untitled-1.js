// fetch("https://vod-ap-singapore-1.bytevcloudapi.com/?Action=ApplyUploadInner&Version=2020-11-19&SpaceName=ad_site&FileType=video&IsInner=1&FileSize=4881561&s=oa7bf2b83u8", {
//   "headers": {
//     "accept": "*/*",
//     "accept-language": "zh,en;q=0.9,zh-CN;q=0.8",
//     "authorization": "AWS4-HMAC-SHA256 Credential=AKTPNjEzNjVlOGUyM2QwNGRjZTg4M2M2ODJlZTM4NzNlNWI/20240224/us-east-1/vod/aws4_request, SignedHeaders=x-amz-date;x-amz-security-token, Signature=fb373abcc03d9759e3b0889d4682eb7c052a0e4156787a1878eb9afd395997af",
//     "x-amz-date": "20240224T161649Z",
//     "x-amz-security-token": "STS2eyJMVEFjY2Vzc0tleUlkIjoiQUtBUE9EazNZbUl6Wm1FMllUVTNOREZpTW1Gak1tVTJZV014T0RWaFpHSTRNR1UiLCJBY2Nlc3NLZXlJZCI6IkFLVFBOakV6TmpWbE9HVXlNMlF3TkdSalpUZzRNMk0yT0RKbFpUTTROek5sTldJIiwiU2lnbmVkU2VjcmV0QWNjZXNzS2V5IjoiZTVaMGMxR0E5Nnc3NHliOWVhMmQ3eThsdHJVVFBEeWE0bm1XMWZTUWJieUQ4RkdEWkphaTZhUHIwYVJaeHJLaFRzR1RNYWI5UU1Vc1VDbFhpdS93YWZQTks2TVhvOTFLS0lPTS9TNDY1Wjdpc3NtbWMvVitWVE1oZFZQa0s1WloiLCJFeHBpcmVkVGltZSI6MTcwODc5NTAwOSwiUG9saWN5U3RyaW5nIjoie1wiU3RhdGVtZW50XCI6W3tcIkVmZmVjdFwiOlwiQWxsb3dcIixcIkFjdGlvblwiOltcIkltYWdlWDpBcHBseUltYWdlVXBsb2FkXCIsXCJJbWFnZVg6Q29tbWl0SW1hZ2VVcGxvYWRcIixcInZvZDoqXCJdLFwiUmVzb3VyY2VcIjpbXCJ0cm46SW1hZ2VYOio6KjpTZXJ2aWNlSWQvbjI3MDNtbzlnaVwiXX1dfSIsIlNpZ25hdHVyZSI6ImVmMzMxMzllMGU1ZWRmMWUyOGNjZDZjNjExODYzY2MwNjFhYzgzOGFiNmVlMGMxOTMzY2Y0M2U2MGZmYWY0YzgifQ==",
//   },
//   "body": null,
//   "method": "GET"
// }).then(res => res.json()).then(v => console.log(v));

// const crypto = require("crypto");
// const hmac = crypto.createHmac('sha256',"");
// hmac.update(['AWS4-HMAC-SHA256',
// '20240224',
// '20240224/us-east-1/vod/aws4_request',
// crypto.createHash('sha256').update('GET\n/\nAction=ApplyUploadInner&FileSize=2880252&FileType=video&IsInner=1&SpaceName=ad_site&Version=2020-11-19&s=y8qzv0pp3af\nx-amz-date:20240224T185339Z\nx-amz-security-token:STS2eyJMVEFjY2Vzc0tleUlkIjoiQUtBUE9EazNZbUl6Wm1FMllUVTNOREZpTW1Gak1tVTJZV014T0RWaFpHSTRNR1UiLCJBY2Nlc3NLZXlJZCI6IkFLVFBabVkzT1dRM1ptWXpaVGs1TkdJek9XSTFNak5pWkdNd01UWmhZbVEzTXpNIiwiU2lnbmVkU2VjcmV0QWNjZXNzS2V5IjoicjlodkNwM2tnOUt3cVJYV3VZa0tZS2VEMWNoUnllUDFaaHMramJkN3dueUV0RTNKbHFNUzlHQTU5SmkyK0x5eW85OUgzViswVUpaVG5KK3hvQXV0cW51bXByQzU4dmo4S0docjZHSEpWVXhock42dStvZE50K2pscDFBenpKMHEiLCJFeHBpcmVkVGltZSI6MTcwODgwNDQxOSwiUG9saWN5U3RyaW5nIjoie1wiU3RhdGVtZW50XCI6W3tcIkVmZmVjdFwiOlwiQWxsb3dcIixcIkFjdGlvblwiOltcIkltYWdlWDpBcHBseUltYWdlVXBsb2FkXCIsXCJJbWFnZVg6Q29tbWl0SW1hZ2VVcGxvYWRcIixcInZvZDoqXCJdLFwiUmVzb3VyY2VcIjpbXCJ0cm46SW1hZ2VYOio6KjpTZXJ2aWNlSWQvbjI3MDNtbzlnaVwiXX1dfSIsIlNpZ25hdHVyZSI6IjE2MDdiMjEwOTg5OTJhNDU5MGI4MzU5Y2ViN2EzYzVmY2QxNjk3MTVmYTFhZWM2ZTlhZTQwOTE0ODExNmMyZGYifQ==\n\nx-amz-date;x-amz-security-token\ne3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855').digest()
// ].join('\n'));
// const hash = hmac.digest();
// console.log('hash',hash.toString('hex'));
// console.log('hash',);
fetch("https://tos-d-alisg16-up.tiktokcdn.com/upload/v1/tos-alisg-v-0051c001-sg/oUDlhEgQ9E7umFdG0gZfPIJ2JLJOCbAedLEeAD?uploadmode=part&phase=init", {
  "headers": {
    "accept": "*/*",
    "accept-language": "zh,en;q=0.9,zh-CN;q=0.8",
    "authorization": "SpaceKey/ad_site/0/:version:v2:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3MDkxMjk5NTgsInNpZ25hdHVyZUluZm8iOnsiYWNjZXNzS2V5IjoiQUgyMU1MNUxKMEM0NkFXSTU3VEoiLCJidWNrZXQiOiJ0b3MtYWxpc2ctdi0wMDUxYzAwMS1zZyIsImV4cGlyZSI6MTcwOTEyOTk1OCwiZmlsZUluZm9zIjpbeyJvaWRLZXkiOiJvVURsaEVnUTlFN3VtRmRHMGdaZlBJSjJKTEpPQ2JBZWRMRWVBRCIsImZpbGVUeXBlIjoiMCJ9XSwiZXh0cmEiOnsiYmxvY2tfbW9kZSI6IiIsImNsdXN0ZXIiOiJkZWZhdWx0IiwiY29udGVudF90eXBlX2Jsb2NrIjoie1wibWltZV9wY3RcIjowLFwibW9kZVwiOjAsXCJtaW1lX2xpc3RcIjpudWxsLFwiY29uZmxpY3RfYmxvY2tcIjpmYWxzZX0iLCJkYyI6InNnMSIsImVuY3J5cHRfYWxnbyI6IiIsImVuY3J5cHRfa2V5IjoiIiwic3BhY2UiOiJhZF9zaXRlIn19fQ.fszN6hHorfG4qK0s81ONcFX7FpuZZ4ETWj2bblZXgZQ",
    "cache-control": "no-cache",
    "content-type": "multipart/form-data; boundary=----WebKitFormBoundary5E3kycHBdG2i9uQ4",
    "pragma": "no-cache",
    "sec-ch-ua": "\"Not A(Brand\";v=\"99\", \"Google Chrome\";v=\"121\", \"Chromium\";v=\"121\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"macOS\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "cross-site",
    "x-storage-u": "7338823384392107009",
    "Referer": "https://ads.tiktok.com/",
    "Referrer-Policy": "strict-origin-when-cross-origin"
  },
  "body": "------WebKitFormBoundary5E3kycHBdG2i9uQ4--\r\n",
  "method": "POST"
})
	.then((v) => v.json())
	.then((res) => console.log("res", res))
	.catch((err) => console.log(err));
