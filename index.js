const Koa = require("koa");
const Router = require("@koa/router");
const { config } = require("dotenv");
const { koaBody } = require("koa-body");
const uploadTiktok = require("./src/tiktok/upload-tiktok");
const logger = require("./src/utils/logger");
const { checkIpIsLocal } = require("./src/utils/helper");
const app = new Koa();
const router = new Router();

config();

router.get("/test", async (ctx) => {
	ctx.response.body = "hello koa";
});

router.post("/save-video", async (ctx, next) => {
	try {
		const clientIp = ctx.request.ip;
		if (!checkIpIsLocal(clientIp) && !Boolean(process.env.SKIP_CHECK_IP)) {
			logger.info("check ip error:" + clientIp);
			ctx.response.body = {
				code: -1,
				message: "无调用权限",
			};
			return;
		}
		const type = ctx.request?.body?.type;
		let file = ctx.request.files.file;
		file = Array.isArray(file) ? file[0] : file;
		if (!file || !type) {
			return (ctx.response.body = {
				code: -1,
				message: "未获取到文件信息，请检查是否上传文件",
			});
		}
		const res = await uploadTiktok(file, type);
		ctx.response.body = {
			code: 0,
			data: res,
		};
	} catch (e) {
		logger.error("request error:" + JSON.stringify(e));
		ctx.response.body = {
			code: -1,
			message: e.message,
		};
	}
});

app
	.use(
		koaBody({
			multipart: true,
		})
	)
	.use(async (ctx, next) => {
		logger.info("request:" + JSON.stringify(ctx?.request?.files?.file || ""));
		await next();
		logger.info("response:" + JSON.stringify(ctx?.response?.body || ""));
	})
	.use(router.routes())
	.use(router.allowedMethods());

app.listen(8888);
