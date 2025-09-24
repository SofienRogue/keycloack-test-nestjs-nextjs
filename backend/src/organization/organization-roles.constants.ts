import {OrganizationRoleEnum, OrganizationRoleProps} from "./organization.enum";


export const ORGANIZATION_ROLES: Record<OrganizationRoleEnum, OrganizationRoleProps> = {
    [OrganizationRoleEnum.ADMIN]: {
        name: OrganizationRoleEnum.ADMIN,
        description: 'Full administrative access to the organization',
    },
    [OrganizationRoleEnum.EDITOR]: {
        name: OrganizationRoleEnum.EDITOR,
        description: 'Can view and edit organization content',
    },
    [OrganizationRoleEnum.VIEWER]: {
        name: OrganizationRoleEnum.VIEWER,
        description: 'Can view organization content',
    },
    [OrganizationRoleEnum.MEMBER]: {
        name: OrganizationRoleEnum.MEMBER,
        description: 'Basic organization member',
    },
    [OrganizationRoleEnum.OWNER]: {
        name: OrganizationRoleEnum.OWNER,
        description: 'Organization owner with full privileges',
    }
};