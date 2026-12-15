import { Request, Response, NextFunction } from "express";
import { AuditLogService } from "./audit-log.service.js";

function parsePositiveInt(value: unknown): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function parseString(value: unknown): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" && raw.trim() !== "" ? raw.trim() : null;
}

function isObjectOrNull(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === "object" && !Array.isArray(value));
}

export class AuditLogController {

  static async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const filters: {
        userId?: number;
        entity?: string;
        entityId?: number;
        action?: string;
      } = {};

      if (req.query.userId !== undefined) {
        const userId = parsePositiveInt(req.query.userId);
        if (!userId) return res.status(400).json({ message: "Invalid userId" });
        filters.userId = userId;
      }
      if (req.query.entity !== undefined) {
        const entity = parseString(req.query.entity);
        if (!entity) return res.status(400).json({ message: "Invalid entity" });
        filters.entity = entity;
      }
      if (req.query.entityId !== undefined) {
        const entityId = parsePositiveInt(req.query.entityId);
        if (!entityId) return res.status(400).json({ message: "Invalid entityId" });
        filters.entityId = entityId;
      }
      if (req.query.action !== undefined) {
        const action = parseString(req.query.action);
        if (!action) return res.status(400).json({ message: "Invalid action" });
        filters.action = action;
      }

      const logs = await AuditLogService.findAll(filters);
      return res.json(logs);
    } catch (error) {
      next(error);
    }
  }


  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parsePositiveInt(req.params.id);
      if (!id) return res.status(400).json({ message: "Invalid ID" });

      const log = await AuditLogService.findById(id);
      if (!log) return res.status(404).json({ message: "Audit log not found" });

      return res.json(log);
    } catch (error) {
      next(error);
    }
  }


  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = parsePositiveInt(req.body.userId);
      const entity = parseString(req.body.entity);
      const entityId = parsePositiveInt(req.body.entityId);
      const action = parseString(req.body.action);

      if (!userId || !entity || !entityId || !action) {
        return res.status(400).json({
          message: "userId, entity, entityId and action are required",
        });
      }

      const { previousValues, newValues } = req.body;
      if (!isObjectOrNull(previousValues) || !isObjectOrNull(newValues)) {
        return res.status(400).json({
          message: "previousValues and newValues must be objects or null",
        });
      }

      const log = await AuditLogService.create({
        userId,
        entity,
        entityId,
        action,
        previousValues: previousValues ?? null,
        newValues: newValues ?? null,
      });

      return res.status(201).json(log);
    } catch (error) {
      next(error);
    }
  }
}