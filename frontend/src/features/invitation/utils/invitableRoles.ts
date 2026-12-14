import type { Role } from '../../role/types/role'

const FULL_ACCESS_ROLE = 'ADMIN'

/** Roles a non-admin (e.g. a teacher) may assign. Must match the backend. */
export const RESTRICTED_INVITABLE_ROLES = ['STUDENT']

/**
 * The backend enforces the same rule (invitation-roles.ts); this only avoids offering options it would
 * reject.
 */
export function invitableRoles(roles: Role[], userRoles: string[] | undefined): Role[] {
    // Without user data (unknown permissions) show all and let the API decide.
    if (!userRoles || userRoles.includes(FULL_ACCESS_ROLE)) return roles
    return roles.filter(role => RESTRICTED_INVITABLE_ROLES.includes(role.name))
}
