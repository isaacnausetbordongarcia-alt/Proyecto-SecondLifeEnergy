import { Router } from "express";
import { AuditLogController } from "./audit-log.controller.js";
import { bearerAuth } from "../../middlewares/bearer-auth.middleware.js";
import { authorize } from "../rcba/authorize.middleware.js";

const router = Router();

router.use(bearerAuth);

router.get("/", authorize("audit-log:read"), AuditLogController.findAll);
router.get("/:id", authorize("audit-log:read"), AuditLogController.findById);
router.post("/", authorize("audit-log:create"), AuditLogController.create);

export default router;