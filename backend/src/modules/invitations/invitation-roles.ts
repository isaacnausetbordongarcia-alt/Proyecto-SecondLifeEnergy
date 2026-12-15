import { RbacService } from "../rcba/rbac.service.js";
import { Role } from "../rcba/role.model.js";

const FULL_ACCESS_ROLE = "ADMIN";

/** Roles a non-admin (e.g. a teacher) may assign in an invitation. */
export const RESTRICTED_INVITABLE_ROLES = ["STUDENT"];

/** ADMIN may use any role; everyone else only RESTRICTED_INVITABLE_ROLES. */
export async function canInviteWithRole(userId: number, roleId: number): Promise<boolean> {
    const user = await RbacService.getUserPermissions(userId);
    const userRoles = (user?.roles ?? []).map(role => role.name);
    if (userRoles.includes(FULL_ACCESS_ROLE)) return true;

    const role = await Role.findByPk(roleId);
    return !!role && RESTRICTED_INVITABLE_ROLES.includes(role.name);
}
