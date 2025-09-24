export enum OrganizationRoleEnum {
    ADMIN = 'admin',
    EDITOR = 'editor',
    VIEWER = 'viewer',
    MEMBER = 'member',
    OWNER = 'owner'
}

// Optional: Helper type for role arrays
export type OrganizationRoleProps = {
    name: OrganizationRoleEnum;
    description: string;
};