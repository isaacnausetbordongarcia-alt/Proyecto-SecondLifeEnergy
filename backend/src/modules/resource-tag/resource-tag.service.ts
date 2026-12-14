import { ResourceTag } from "./resource-tag.model.js";
import { Resource } from "../resources/resource.model.js";
import { Tag } from "../tags/tag.model.js";

export class ResourceTagService {

  static async findAll() {
    return ResourceTag.findAll({
      order: [["resourceId", "ASC"], ["tagId", "ASC"]],
    });
  }


  static async findById(resourceId: number, tagId: number) {
    return ResourceTag.findOne({ where: { resourceId, tagId } });
  }


  static async create(data: { resourceId: number; tagId: number }) {
    return ResourceTag.create(data);
  }


  static async update(
    link: ResourceTag,
    data: Partial<{ resourceId: number; tagId: number }>
  ) {
    const resourceId = data.resourceId ?? link.resourceId;
    const tagId = data.tagId ?? link.tagId;

    await ResourceTag.update(
      { resourceId, tagId },
      { where: { resourceId: link.resourceId, tagId: link.tagId } }
    );

    return ResourceTag.findOne({ where: { resourceId, tagId } });
  }


  static async delete(link: ResourceTag) {
    await ResourceTag.destroy({
      where: { resourceId: link.resourceId, tagId: link.tagId },
    });
  }


  static async findTagsByResource(resourceId: number) {
    const links = await ResourceTag.findAll({ where: { resourceId } });
    const tagIds = links.map((l) => l.tagId);
    if (tagIds.length === 0) return [];

    return Tag.findAll({ where: { id: tagIds } });
  }


  static async findResourcesByTag(tagId: number) {
    const links = await ResourceTag.findAll({ where: { tagId } });
    const resourceIds = links.map((l) => l.resourceId);
    if (resourceIds.length === 0) return [];

    return Resource.findAll({
      where: { id: resourceIds },
      order: [["publishedAt", "DESC"]],
    });
  }
}