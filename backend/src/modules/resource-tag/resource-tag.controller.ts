import { Request, Response, NextFunction } from "express";
import { ResourceTagService } from "./resource-tag.service.js";

function parsePositiveInt(value: unknown): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export class ResourceTagController {

  static async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const links = await ResourceTagService.findAll();
      return res.json(links);
    } catch (error) {
      next(error);
    }
  }


  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const resourceId = parsePositiveInt(req.params.resourceId);
      const tagId = parsePositiveInt(req.params.tagId);
      if (!resourceId || !tagId) {
        return res.status(400).json({ message: "Invalid IDs" });
      }

      const link = await ResourceTagService.findById(resourceId, tagId);
      if (!link) return res.status(404).json({ message: "Link not found" });

      return res.json(link);
    } catch (error) {
      next(error);
    }
  }


  static async findTagsByResource(req: Request, res: Response, next: NextFunction) {
    try {
      const resourceId = parsePositiveInt(req.params.resourceId);
      if (!resourceId) return res.status(400).json({ message: "Invalid resource ID" });

      const tags = await ResourceTagService.findTagsByResource(resourceId);
      return res.json(tags);
    } catch (error) {
      next(error);
    }
  }


  static async findResourcesByTag(req: Request, res: Response, next: NextFunction) {
    try {
      const tagId = parsePositiveInt(req.params.tagId);
      if (!tagId) return res.status(400).json({ message: "Invalid tag ID" });

      const resources = await ResourceTagService.findResourcesByTag(tagId);
      return res.json(resources);
    } catch (error) {
      next(error);
    }
  }


  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const resourceId = parsePositiveInt(req.body.resourceId);
      const tagId = parsePositiveInt(req.body.tagId);
      if (!resourceId || !tagId) {
        return res.status(400).json({ message: "resourceId and tagId are required" });
      }

      if (await ResourceTagService.findById(resourceId, tagId)) {
        return res.status(409).json({ message: "The tag is already linked to the resource" });
      }

      const link = await ResourceTagService.create({ resourceId, tagId });
      return res.status(201).json(link);
    } catch (error) {
      next(error);
    }
  }


  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const resourceId = parsePositiveInt(req.params.resourceId);
      const tagId = parsePositiveInt(req.params.tagId);
      if (!resourceId || !tagId) {
        return res.status(400).json({ message: "Invalid IDs" });
      }

      const link = await ResourceTagService.findById(resourceId, tagId);
      if (!link) return res.status(404).json({ message: "Link not found" });

      const data: { resourceId?: number; tagId?: number } = {};

      if (req.body.resourceId !== undefined) {
        const parsed = parsePositiveInt(req.body.resourceId);
        if (!parsed) return res.status(400).json({ message: "Invalid resourceId" });
        data.resourceId = parsed;
      }
      if (req.body.tagId !== undefined) {
        const parsed = parsePositiveInt(req.body.tagId);
        if (!parsed) return res.status(400).json({ message: "Invalid tagId" });
        data.tagId = parsed;
      }
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: "resourceId or tagId is required" });
      }

      const newResourceId = data.resourceId ?? resourceId;
      const newTagId = data.tagId ?? tagId;
      const changed = newResourceId !== resourceId || newTagId !== tagId;

      if (changed && (await ResourceTagService.findById(newResourceId, newTagId))) {
        return res.status(409).json({ message: "The tag is already linked to the resource" });
      }

      const updated = await ResourceTagService.update(link, data);
      return res.json(updated);
    } catch (error) {
      next(error);
    }
  }


  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const resourceId = parsePositiveInt(req.params.resourceId);
      const tagId = parsePositiveInt(req.params.tagId);
      if (!resourceId || !tagId) {
        return res.status(400).json({ message: "Invalid IDs" });
      }

      const link = await ResourceTagService.findById(resourceId, tagId);
      if (!link) return res.status(404).json({ message: "Link not found" });

      await ResourceTagService.delete(link);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}