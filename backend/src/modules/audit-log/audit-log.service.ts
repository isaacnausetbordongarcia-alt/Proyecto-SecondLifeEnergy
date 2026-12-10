import { AuditLog } from "./audit-log.model.js";

export class AuditLogService {

  static async findAll(filters: {
    userId?: number;
    entity?: string;
    entityId?: number;
    action?: string;
  } = {}) {
    return AuditLog.findAll({
      where: filters,
      order: [["createdAt", "DESC"]],
    });
  }


  static async findById(id: number) {
    return AuditLog.findByPk(id);
  }


  static async create(data: {
    userId: number;
    entity: string;
    entityId: number;
    action: string;
    previousValues?: object | null;
    newValues?: object | null;
  }) {
    return AuditLog.create(data);
  }
}