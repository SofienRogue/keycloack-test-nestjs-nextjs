import { SetMetadata } from '@nestjs/common';
import {OrganizationRoleEnum} from "../organization.enum";

export const OrganizationRoles = (...roles: OrganizationRoleEnum[]) =>
    SetMetadata('organizationRoles', roles);