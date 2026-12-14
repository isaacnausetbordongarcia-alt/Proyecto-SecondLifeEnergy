import { Router } from "express";
import { ArticleResourceController } from "./article-resource.controller.js";
import { bearerAuth } from "../../middlewares/bearer-auth.middleware.js";
import { authorize } from "../rcba/authorize.middleware.js";

const router = Router();

router.use(bearerAuth);

router.get("/", authorize("article-resource:read"), ArticleResourceController.findAll);
router.get("/article/:articleId", authorize("article-resource:read"), ArticleResourceController.findResourcesByArticle);
router.get("/resource/:resourceId", authorize("article-resource:read"), ArticleResourceController.findArticleIdsByResource);
router.get("/:articleId/:resourceId", authorize("article-resource:read"), ArticleResourceController.findById);
router.post("/", authorize("article-resource:create"), ArticleResourceController.create);
router.put("/:articleId/:resourceId", authorize("article-resource:update"), ArticleResourceController.update);
router.delete("/:articleId/:resourceId", authorize("article-resource:delete"), ArticleResourceController.delete);

export default router;