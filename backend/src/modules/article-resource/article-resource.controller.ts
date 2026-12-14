import { Request, Response, NextFunction } from "express";
import { ArticleResourceService } from "./article-resource.service.js";

function parsePositiveInt(value: unknown): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export class ArticleResourceController {

  static async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const links = await ArticleResourceService.findAll();
      return res.json(links);
    } catch (error) {
      next(error);
    }
  }


  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const articleId = parsePositiveInt(req.params.articleId);
      const resourceId = parsePositiveInt(req.params.resourceId);
      if (!articleId || !resourceId) {
        return res.status(400).json({ message: "Invalid IDs" });
      }

      const link = await ArticleResourceService.findById(articleId, resourceId);
      if (!link) return res.status(404).json({ message: "Link not found" });

      return res.json(link);
    } catch (error) {
      next(error);
    }
  }


  static async findResourcesByArticle(req: Request, res: Response, next: NextFunction) {
    try {
      const articleId = parsePositiveInt(req.params.articleId);
      if (!articleId) return res.status(400).json({ message: "Invalid article ID" });

      const resources = await ArticleResourceService.findResourcesByArticle(articleId);
      return res.json(resources);
    } catch (error) {
      next(error);
    }
  }


  static async findArticleIdsByResource(req: Request, res: Response, next: NextFunction) {
    try {
      const resourceId = parsePositiveInt(req.params.resourceId);
      if (!resourceId) return res.status(400).json({ message: "Invalid resource ID" });

      const articleIds = await ArticleResourceService.findArticleIdsByResource(resourceId);
      return res.json(articleIds);
    } catch (error) {
      next(error);
    }
  }


  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const articleId = parsePositiveInt(req.body.articleId);
      const resourceId = parsePositiveInt(req.body.resourceId);
      if (!articleId || !resourceId) {
        return res.status(400).json({ message: "articleId and resourceId are required" });
      }

      if (await ArticleResourceService.findById(articleId, resourceId)) {
        return res.status(409).json({ message: "The resource is already linked to the article" });
      }

      const link = await ArticleResourceService.create({ articleId, resourceId });
      return res.status(201).json(link);
    } catch (error) {
      next(error);
    }
  }


  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const articleId = parsePositiveInt(req.params.articleId);
      const resourceId = parsePositiveInt(req.params.resourceId);
      if (!articleId || !resourceId) {
        return res.status(400).json({ message: "Invalid IDs" });
      }

      const link = await ArticleResourceService.findById(articleId, resourceId);
      if (!link) return res.status(404).json({ message: "Link not found" });

      const data: { articleId?: number; resourceId?: number } = {};

      if (req.body.articleId !== undefined) {
        const parsed = parsePositiveInt(req.body.articleId);
        if (!parsed) return res.status(400).json({ message: "Invalid articleId" });
        data.articleId = parsed;
      }
      if (req.body.resourceId !== undefined) {
        const parsed = parsePositiveInt(req.body.resourceId);
        if (!parsed) return res.status(400).json({ message: "Invalid resourceId" });
        data.resourceId = parsed;
      }
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: "articleId or resourceId is required" });
      }

      const newArticleId = data.articleId ?? articleId;
      const newResourceId = data.resourceId ?? resourceId;
      const changed = newArticleId !== articleId || newResourceId !== resourceId;

      if (changed && (await ArticleResourceService.findById(newArticleId, newResourceId))) {
        return res.status(409).json({ message: "The resource is already linked to the article" });
      }

      const updated = await ArticleResourceService.update(link, data);
      return res.json(updated);
    } catch (error) {
      next(error);
    }
  }


  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const articleId = parsePositiveInt(req.params.articleId);
      const resourceId = parsePositiveInt(req.params.resourceId);
      if (!articleId || !resourceId) {
        return res.status(400).json({ message: "Invalid IDs" });
      }

      const link = await ArticleResourceService.findById(articleId, resourceId);
      if (!link) return res.status(404).json({ message: "Link not found" });

      await ArticleResourceService.delete(link);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}