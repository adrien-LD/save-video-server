const Koa = require("koa");
const Router = require("@koa/router");
const { config } = require("dotenv");
const { koaBody } = require("koa-body");
const uploadBaidu = require("./src/baidu/upload-baidu");
const uploadTiktok = require("./src/tiktok/upload-tiktok");
const app = new Koa();
const router = new Router();

config();

router.post("/save-video", async (ctx, next) => {
	try {
		let file = ctx.request.files.file;
		file = Array.isArray(file) ? file[0] : file;
		if (!file) {
			return (ctx.response.body = {
				code: -1,
				message: "未获取到文件信息，请检查是否上传文件",
			});
		}
		const res = await uploadTiktok(file);
		ctx.response.body = {
			code: 0,
			data: res,
		};
	} catch (e) {
		console.log("error", e, e.message);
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
	.use(router.routes())
	.use(router.allowedMethods());

app.listen(1234);
