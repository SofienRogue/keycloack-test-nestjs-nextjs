import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException, HttpException, HttpStatus,
} from '@nestjs/common';
import { KeycloakAdminService } from '../keyclock/keycloak-admin.service';
import { ORGANIZATION_ROLES } from "./organization-roles.constants";
import {JoinOrganizationDto} from "./dto/join-organization.dto";
import {CreateOrganizationDto} from "./dto/create-organization.dto";

@Injectable()
export class OrganizationService {
  constructor(private keycloakAdmin: KeycloakAdminService) {}

  async createOrganization(
    createOrganizationDto: CreateOrganizationDto,
    ownerEmail: string,
  ) {
    // Check if organization already exists
    const existingOrgs = await this.keycloakAdmin.getOrganizationByName(createOrganizationDto.name);
    if (existingOrgs && existingOrgs.length > 0) {
      throw new HttpException(
          {
            errors: {
              organization: 'Organization with this name already exists',
            },
          },
          HttpStatus.CONFLICT,
      );
    }

    // Find or create owner user
    const owner = await this.keycloakAdmin.findUserByEmail(ownerEmail);
    if (!owner) {
      throw new HttpException(
          {
            errors: {
              organization: 'Owner user not found. Please ensure the user exists in Keycloak.',
            },
          },
          HttpStatus.NOT_FOUND,
      );
    }
    // Create organization in Keycloak v25
    const organization = await this.keycloakAdmin.createOrganization(
      createOrganizationDto,
      {
        createdBy: [owner.id!],
        createdAt: [new Date().toISOString()],
        ownerEmail: [ownerEmail],
      },
    );
    // Add Role to organization
    await this.keycloakAdmin.createOrganizationRoles(organization.id!, [ORGANIZATION_ROLES.admin]);
    // Add owner as organization admin
    await this.keycloakAdmin.addUserToOrganization(
      organization.id!,
      owner.id!,
      [ORGANIZATION_ROLES.admin],
    );

    // 4. Grant org roles to owner
    await this.keycloakAdmin.grantUserOrganizationRoles(owner.id!, organization.id!, [{
      name: 'admin',
      description: 'Organization Administrator',
    }]);

    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      attributes: organization.attributes,
      ownerId: owner.id,
      ownerEmail: ownerEmail,
      domains: organization.domains || [],
    };
  }

  async joinOrganization(
    userEmail: string,
    joinOrganizationDto: JoinOrganizationDto
  ) {
    // Verify organization exists
    const organization = await this.keycloakAdmin.getOrganizationById(joinOrganizationDto.orgId);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Find user
    const user = await this.keycloakAdmin.findUserByEmail(userEmail);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user is already a member
    const members = await this.keycloakAdmin.getOrganizationMembers(joinOrganizationDto.orgId);
    const isAlreadyMember = members.some((member) => member.id === user.id);

    if (isAlreadyMember) {
      throw new ConflictException(
        'User is already a member of this organization',
      );
    }

    return {
      organizationId: joinOrganizationDto.orgId,
      organizationName: organization.name,
      userId: user.id,
      userEmail: userEmail,
      joinedAt: new Date().toISOString(),
    };
  }

  async getOrganizationDetails(orgId: string) {
    const organization = await this.keycloakAdmin.getOrganizationById(orgId);
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    const members = await this.keycloakAdmin.getOrganizationMembers(orgId);

    return {
      id: organization.id,
      name: organization.name,
      description: organization.description,
      attributes: organization.attributes,
      domains: organization.domains || [],
      members: members.map((member) => ({
        id: member.id,
        username: member.username,
        email: member.email,
        firstName: member.firstName,
        lastName: member.lastName,
        created: member.createdTimestamp,
      })),
      memberCount: members.length,
      enabled: organization.enabled,
    };
  }

  async getUserOrganizations(userEmail: string) {
    const user = await this.keycloakAdmin.findUserByEmail(userEmail);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const organizations = await this.keycloakAdmin.getUserOrganizations(
      user.id!,
    );

    // Enhance with role information
    /*const enhancedOrgs = await Promise.all(
        organizations.map(async (org) => {
          const members = await this.keycloakAdmin.getOrganizationMembers(org.id!);
          const userMember = members.find(member => member.id === user.id);

          return {
            id: org.id,
            name: org.name,
            description: org.description,
            role: this.determineUserRole(userMember),
            memberCount: members.length,
            enabled: org.enabled,
            joinedAt: userMember?.created,
          };
        })
    );*/

    return organizations;
  }

  async leaveOrganization(orgId: string, userEmail: string) {
    const user = await this.keycloakAdmin.findUserByEmail(userEmail);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user is the owner
    const organization = await this.keycloakAdmin.getOrganizationById(orgId);
    const ownerId = organization.attributes?.createdBy?.[0];

    if (ownerId === user.id) {
      throw new ForbiddenException(
        'Organization owner cannot leave the organization. Transfer ownership first.',
      );
    }

    await this.keycloakAdmin.removeUserFromOrganization(orgId, user.id!);

    return {
      success: true,
      message: 'Successfully left organization',
      organizationId: orgId,
      userId: user.id,
    };
  }

  async deleteOrganization(orgId: string, userEmail: string) {
    const user = await this.keycloakAdmin.findUserByEmail(userEmail);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify user is owner of organization
    const organization = await this.keycloakAdmin.getOrganizationById(orgId);
    const ownerId = organization.attributes?.createdBy?.[0];

    if (ownerId !== user.id) {
      throw new ForbiddenException(
        'Only organization owner can delete the organization',
      );
    }

    await this.keycloakAdmin.deleteOrganization(orgId);

    return {
      success: true,
      message: 'Organization deleted successfully',
      organizationId: orgId,
    };
  }
  /*
  async updateOrganization(orgId: string, updates: any, userEmail: string) {
    const user = await this.keycloakAdmin.findUserByEmail(userEmail);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify user has permission to update (owner or admin)
    const organization = await this.keycloakAdmin.getOrganizationById(orgId);
    const ownerId = organization.attributes?.createdBy?.[0];

    if (ownerId !== user.id) {
      throw new ForbiddenException('Only organization owner can update the organization');
    }

    const updatedOrg = await this.keycloakAdmin.updateOrganization(orgId, updates);

    return {
      id: updatedOrg.id,
      name: updatedOrg.name,
      description: updatedOrg.description,
      attributes: updatedOrg.attributes,
    };
  }

  private determineUserRole(member: any): string {
    if (!member) return 'guest';

    // In Keycloak v25, roles are part of the membership
    // This is a simplified implementation - adjust based on your role structure
    return member.roles?.includes('admin') ? 'admin' : 'member';
  }
  */
}
