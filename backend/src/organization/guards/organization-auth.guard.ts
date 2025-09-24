// organization-auth.guard.ts
import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { OrganizationRoleEnum } from "../organization.enum";

@Injectable()
export class OrganizationAuthGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.get<OrganizationRoleEnum[]>(
            'organizationRoles',
            context.getHandler(),
        );

        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;
        const orgId = request.params.id;

        if (!orgId) {
            throw new ForbiddenException('Organization ID is required');
        }

        const userOrgRoles = this.extractUserOrganizationRoles(user, orgId);
        console.log(`User ${user.email} has roles in org ${orgId}:`, userOrgRoles);

        // Convert string roles to enum values for comparison
        const userOrgRoleEnums = this.mapToOrganizationRoles(userOrgRoles);

        const hasRequiredRole = requiredRoles.some(requiredRole =>
            userOrgRoleEnums.includes(requiredRole)
        );

        if (!hasRequiredRole) {
            throw new ForbiddenException(
                `Insufficient permissions for organization ${orgId}. ` +
                `Required: ${requiredRoles.join(' OR ')}, ` +
                `Your roles: ${userOrgRoleEnums.join(', ') || 'none'}`
            );
        }

        return true;
    }

    private extractUserOrganizationRoles(user: any, orgId: string): string[] {
        try {
            if (!user.organizations_role) return [];

            const orgEntryRegex = new RegExp(`${orgId}=\\{([^}]+)\\}`);
            const orgMatch = user.organizations_role.match(orgEntryRegex);

            if (!orgMatch) return [];

            const rolesRegex = /roles=\[([^\]]+)\]/;
            const rolesMatch = orgMatch[1].match(rolesRegex);

            if (rolesMatch && rolesMatch[1]) {
                const rolesString = rolesMatch[1].trim();
                return rolesString.split(',').map(role => role.trim());
            }

            return [];
        } catch (error) {
            console.error('Error parsing organization roles:', error);
            return [];
        }
    }

    private mapToOrganizationRoles(roleStrings: string[]): OrganizationRoleEnum[] {
        return roleStrings
            .map(role => {
                // Convert string to enum value
                const upperRole = role.toUpperCase();
                if (Object.values(OrganizationRoleEnum).includes(role as OrganizationRoleEnum)) {
                    return role as OrganizationRoleEnum;
                }
                return null;
            })
            .filter((role): role is OrganizationRoleEnum => role !== null);
    }
}