import { Router } from "express";
import { ResourceTagController } from "./resource-tag.controller.js";
import { bearerAuth } from "../../middlewares/bearer-auth.middleware.js";
import { authorize } from "../rcba/authorize.middleware.js";

const router = Router();

router.use(bearerAuth);

router.get("/", authorize("resource-tag:read"), ResourceTagController.findAll);
router.get("/resource/:resourceId", authorize("resource-tag:read"), ResourceTagController.findTagsByResource);
router.get("/tag/:tagId", authorize("resource-tag:read"), ResourceTagController.findResourcesByTag);
router.get("/:resourceId/:tagId", authorize("resource-tag:read"), ResourceTagController.findById);
router.post("/", authorize("resource-tag:create"), ResourceTagController.create);
router.put("/:resourceId/:tagId", authorize("resource-tag:update"), ResourceTagController.update);
router.delete("/:resourceId/:tagId", authorize("resource-tag:delete"), ResourceTagController.delete);

export default router;