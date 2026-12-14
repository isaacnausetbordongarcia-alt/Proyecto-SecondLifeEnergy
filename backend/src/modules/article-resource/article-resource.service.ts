import { ArticleResource } from "./article-resource.model.js";
import { Resource } from "../resources/resource.model.js";

export class ArticleResourceService {

  static async findAll() {
    return ArticleResource.findAll({
      order: [["articleId", "ASC"], ["resourceId", "ASC"]],
    });
  }


  static async findById(articleId: number, resourceId: number) {
    return ArticleResource.findOne({ where: { articleId, resourceId } });
  }


  static async create(data: { articleId: number; resourceId: number }) {
    return ArticleResource.create(data);
  }


  static async update(
    link: ArticleResource,
    data: Partial<{ articleId: number; resourceId: number }>
  ) {
    const articleId = data.articleId ?? link.articleId;
    const resourceId = data.resourceId ?? link.resourceId;

    await ArticleResource.update(
      { articleId, resourceId },
      { where: { articleId: link.articleId, resourceId: link.resourceId } }
    );

    return ArticleResource.findOne({ where: { articleId, resourceId } });
  }


  static async delete(link: ArticleResource) {
    await ArticleResource.destroy({
      where: { articleId: link.articleId, resourceId: link.resourceId },
    });
  }


  static async findResourcesByArticle(articleId: number) {
    const links = await ArticleResource.findAll({ where: { articleId } });
    const resourceIds = links.map((l) => l.resourceId);
    if (resourceIds.length === 0) return [];

    return Resource.findAll({ where: { id: resourceIds } });
  }


  static async findArticleIdsByResource(resourceId: number) {
    const links = await ArticleResource.findAll({ where: { resourceId } });
    return links.map((l) => l.articleId);
  }
}