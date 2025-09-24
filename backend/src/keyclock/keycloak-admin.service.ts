import {HttpException, HttpStatus, Inject, Injectable, Logger, Scope} from '@nestjs/common';
import KeycloakAdminClient from '@keycloak/keycloak-admin-client';
import OrganizationRepresentation from '@keycloak/keycloak-admin-client/lib/defs/organizationRepresentation';
import {v4 as uuidv4} from 'uuid'
import {ClsService} from "nestjs-cls";
import {CreateOrganizationDto} from "../organization/dto/create-organization.dto";

@Injectable({ scope: Scope.REQUEST })
export class KeycloakAdminService {
  private readonly logger = new Logger(KeycloakAdminService.name);
    constructor(
        @Inject(KeycloakAdminClient)
        private readonly adminClient: KeycloakAdminClient,
        private readonly clsService: ClsService,
    ) {}


  async createOrganization(createOrganizationDto:CreateOrganizationDto,
      attributes?: Record<string, any>
  ): Promise<any> {
      await this.ensureAuthenticated();

      const orgId = uuidv4();
      const realmName = this.clsService.get('realm');
      const baseUrl = this.adminClient.baseUrl || 'http://localhost:8080';
      const token = this.adminClient.accessToken;

      const payload = {
          id: orgId,
          name: createOrganizationDto.name,
          displayName: createOrganizationDto.name,
          realm: realmName,
          attributes: attributes ?? {},
          domains: [`${createOrganizationDto.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`],
      };

      const response = await fetch(
          `${baseUrl}/realms/${realmName}/orgs`,
          {
              method: 'POST',
              headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify(payload),
          },
      );
      if (!response.ok) {
          const err = await response.text();
          throw new HttpException(
              {
                  errors: {
                      organization: `Failed to create org: ${response.status} ${err}`,
                  },
              },
              HttpStatus.PRECONDITION_FAILED,
          );
      }
      return {...response, id: orgId};
  }



  async getOrganizationById(orgId: string): Promise<OrganizationRepresentation> {
      await this.ensureAuthenticated();
      const realmName = this.clsService.get('realm');
      const baseUrl = this.adminClient.baseUrl || 'http://localhost:8080';
      const token = this.adminClient.accessToken;
      const response = await fetch(
          `${baseUrl}/realms/${realmName}/orgs/${orgId}`,
          {
              method: 'GET',
              headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
              },
          },
      );
      if (!response.ok) {
          const err = await response.text();
          throw new HttpException(
              {
                  errors: {
                      organization: `Failed to create org: ${response.status} ${err}`,
                  },
              },
              HttpStatus.PRECONDITION_FAILED,
          );
      }
      return {...response, id: orgId};
  }

  // Get organization by name (Phase Two orgs extension)
  async getOrganizationByName(name: string): Promise<any[]> {
      await this.ensureAuthenticated();
      const realmName = this.clsService.get('realm');
      const baseUrl = this.adminClient.baseUrl || 'http://localhost:8080';
      const token = this.adminClient.accessToken;

      const response = await fetch(
          `${baseUrl}/realms/${realmName}/orgs?search=${encodeURIComponent(
              name,
          )}`,
          {
              headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
              },
          },
      );

      if (!response.ok) {
          const err = await response.text();
          throw new HttpException(
              {
                  errors: {
                      organization: `Failed to get orgs: ${response.status} ${err}`,
                  },
              },
              HttpStatus.PRECONDITION_FAILED,
          );
      }
      const result = await response.json()
      console.log('getOrganizationByName response', result);
      return result;
  }

// Create new roles for an organization (Phase Two extension)
    async createOrganizationRoles(
        orgId: string,
        roleData: { id?: string; name: string; description?: string }[],
    ): Promise<any> {
        await this.ensureAuthenticated();

        const realmName = this.clsService.get('realm');
        const baseUrl = this.adminClient.baseUrl || 'http://localhost:8080';
        const token = this.adminClient.accessToken;

        const response = await fetch(
            `${baseUrl}/realms/${realmName}/orgs/${orgId}/roles`,
            {
                method: 'PUT', // ✅ must be PUT
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(roleData),
            },
        );

        if (!response.ok) {
            const err = await response.text();
            throw new Error(
                `❌ Failed to create org roles in ${orgId}: ${response.status} ${err}`,
            );
        }
        console.log("createOrganizationRoles response", response);
        this.logger.log(
            `✅ Created org roles in organization ${orgId}`,
        );

        return response;
    }


    // Add owner as organization admin (Phase Two extension)
  async addUserToOrganization(
      orgId: string,
      userId: string,
      roles?: { id?: string; name: string; description?: string }[],
  ): Promise<void> {
      await this.ensureAuthenticated();

      const realmName = this.clsService.get('realm');
      const baseUrl = this.adminClient.baseUrl || 'http://localhost:8080';
      const token = this.adminClient.accessToken;

      const response = await fetch(
          `${baseUrl}/realms/${realmName}/orgs/${orgId}/members/${userId}`,
          {
              method: 'PUT',
              headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
              },
              body: JSON.stringify({ roles }),
          },
      );
      console.log("user add to org response", response);
      if (!response.ok) {
          const err = await response.text();
          throw new Error(
              `❌ Failed to add user ${userId} to org ${orgId}: ${response.status} ${err}`,
          );
      }

      this.logger.log(
          `✅ User ${userId} added to organization ${orgId} with roles:`,
      );
  }

    // Grant organization roles to a user (Phase Two extension)
    async grantUserOrganizationRoles(
        userId: string,
        orgId: string,
        roleData: { id?: string; name: string; description?: string }[],
    ): Promise<void> {
        await this.ensureAuthenticated();

        const realmName = this.clsService.get('realm');
        const baseUrl = this.adminClient.baseUrl || 'http://localhost:8080';
        const token = this.adminClient.accessToken;

        const response = await fetch(
            `${baseUrl}/realms/${realmName}/users/${userId}/orgs/${orgId}/roles`,
            {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(roleData),
            },
        );

        if (!response.ok) {
            const err = await response.text();
            throw new Error(
                `❌ Failed to grant roles to user ${userId} in org ${orgId}: ${response.status} ${err}`,
            );
        }

        this.logger.log(
            `✅ Granted roles [${roleData.map(r => r.name).join(', ')}] to user ${userId} in org ${orgId}`,
        );
    }



    async getOrganizationMembers(orgId: string) {
    await this.ensureAuthenticated();
    return await this.adminClient.organizations.listMembers({
      orgId: orgId,
      first: 0,
      max: 100,
    });
  }

  async removeUserFromOrganization(orgId: string, userId: string) {
    await this.ensureAuthenticated();
    return await this.adminClient.organizations.delMember({
      orgId: orgId,
      userId: userId,
    });
  }

  /*    async updateOrganization(orgId: string, orgData: Partial<OrganizationRepresentation>) {
        await this.ensureAuthenticated();
        return await this.adminClient.organizations.update({ id: orgId }, orgData);
    }
*/
  async deleteOrganization(orgId: string) {
    await this.ensureAuthenticated();
    return await this.adminClient.organizations.delById({ id: orgId });
  }

  // User management
  async findUserByEmail(email: string) {
    await this.ensureAuthenticated();
    const users = await this.adminClient.users.find({
      email,
      exact: true,
    });

    if (!users || users.length === 0) {
      return null;
    }

    // Use the ID from the search result to fetch the full user
    return await this.adminClient.users.findOne({
        id: users[0].id!,
    });
  }

  async findUserById(userId: string) {
    await this.ensureAuthenticated();
    return await this.adminClient.users.findOne({ id: userId });
  }

  async createUser(userData: {
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    password: string;
  }) {
    await this.ensureAuthenticated();

    return await this.adminClient.users.create({
      username: userData.username,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      credentials: [
        {
          type: 'password',
          value: userData.password,
          temporary: false,
        },
      ],
      enabled: true,
      emailVerified: true,
    });
  }

  async getUserOrganizations(userId: string) {
    await this.ensureAuthenticated();

    // Keycloak v25 has improved organizations API
    try {
      const allOrganizations = await this.adminClient.organizations.find();
      const userOrganizations = [];

      for (const org of allOrganizations) {
        try {
          const members = await this.getOrganizationMembers(org.id!);
          if (members.some((member) => member.id === userId)) {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-expect-error
            userOrganizations.push(org);
          }
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (error: any) {
          this.logger.warn(
            `Could not check membership for organization ${org.id}`,
          );
        }
      }
      return userOrganizations;
    } catch (error) {
      this.logger.error('Error fetching user organizations:', error);
      return [];
    }
  }

    private async ensureAuthenticated(): Promise<void> {
        try {
            // Verify the token is still valid
            await this.adminClient.realms.findOne({ realm: this.clsService.get('realm') });
        } catch (error) {
            this.logger.warn('Admin token expired, re-authenticating...');
            throw new Error('Admin client authentication expired');
        }
    }
}
